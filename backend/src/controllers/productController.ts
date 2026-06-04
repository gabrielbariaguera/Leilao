import { Response } from 'express';
import { query } from '../config/database';
import { schedule } from '../jobs/expirationScheduler';
import { AuthRequest } from '../middleware/auth';
import { getHighestBidForProduct, notifyAuctionBid } from '../services/notificationService';

const formatLocalTimestamp = (d: Date) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
};

const normalizeExpirationDate = (input: any) => {
  if (!input) return null;

  if (typeof input === 'string') {
    // Already local timestamp string: YYYY-MM-DD HH:MM(:SS)
    const localMatch = input.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (localMatch) {
      const year = Number(localMatch[1]);
      const month = Number(localMatch[2]);
      const day = Number(localMatch[3]);
      const hh = Number(localMatch[4]);
      const mm = Number(localMatch[5]);
      const ss = localMatch[6] ? Number(localMatch[6]) : 0;
      const d = new Date(year, month - 1, day, hh, mm, ss, 0);
      return formatLocalTimestamp(d);
    }

    // ISO (possibly with timezone): convert to local timestamp string
    if (/^\d{4}-\d{2}-\d{2}T/.test(input)) {
      const d = new Date(input);
      if (!Number.isNaN(d.getTime())) return formatLocalTimestamp(d);
    }

    // DD/MM/YYYY or DD/MM/YYYY HH:MM
    const brMatch = input.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:[ T](\d{2}):(\d{2}))?$/);
    if (brMatch) {
      const day = Number(brMatch[1]);
      const month = Number(brMatch[2]);
      const year = Number(brMatch[3]);
      const hh = brMatch[4] ? Number(brMatch[4]) : 23;
      const mm = brMatch[5] ? Number(brMatch[5]) : 59;
      const d = new Date(year, month - 1, day, hh, mm, 0, 0);
      return formatLocalTimestamp(d);
    }
  }

  return input;
};

export const getAllProducts = async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      `SELECT id, title, description, initial_price, current_price, user_id,
              expiration_date::text AS expiration_date, image_url, status, created_at, updated_at
       FROM products 
       WHERE status = 'active'
       ORDER BY created_at DESC`
    );

    return res.status(200).json({
      products: result.rows,
    });
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    return res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
};

export const getProductById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT id, title, description, initial_price, current_price, 
              expiration_date::text AS expiration_date, image_url, status, user_id, created_at, updated_at
       FROM products 
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    return res.status(200).json({
      product: result.rows[0],
    });
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    return res.status(500).json({ error: 'Erro ao buscar produto' });
  }
};

export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const { title, description, initialPrice, expirationDate, imageUrl } = req.body;

    const expirationIso = normalizeExpirationDate(expirationDate);

    if (!title || !initialPrice || !expirationIso) {
      return res.status(400).json({ 
        error: 'Título, preço inicial e data de expiração são obrigatórios' 
      });
    }

    const result = await query(
      `INSERT INTO products 
       (title, description, initial_price, current_price, expiration_date, image_url, user_id, status)
       VALUES ($1, $2, $3, $3, $4, $5, $6, 'active')
       RETURNING id, title, description, initial_price, current_price, user_id,
                 expiration_date::text AS expiration_date, image_url, status, created_at, updated_at`,
      [title, description || null, initialPrice, expirationIso, imageUrl || null, req.userId]
    );

    const created = result.rows[0];
    // schedule closure (parse timestamp string safely)
    try {
      if (created && created.id && created.expiration_date) {
        const match = String(created.expiration_date).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
        let when: Date | null = null;
        if (match) {
          const year = Number(match[1]);
          const month = Number(match[2]);
          const day = Number(match[3]);
          const hh = Number(match[4]);
          const mm = Number(match[5]);
          const ss = match[6] ? Number(match[6]) : 0;
          when = new Date(year, month - 1, day, hh, mm, ss, 0);
        } else {
          const parsed = new Date(String(created.expiration_date));
          if (!Number.isNaN(parsed.getTime())) when = parsed;
        }

        if (when) {
          console.log(`DEBUG: scheduling created product ${created.id} -> raw='${created.expiration_date}' -> when='${when.toISOString()}'`);
          console.log(`DEBUG: scheduling delay ms=${when.getTime() - Date.now()}`);
          schedule(Number(created.id), when).catch(() => {});
        }
      }
    } catch {}

    return res.status(201).json({
      message: 'Produto criado com sucesso',
      product: created,
    });
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    return res.status(500).json({ error: 'Erro ao criar produto' });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const { id } = req.params;
    const { title, description, initialPrice, expirationDate, imageUrl } = req.body;

    const expirationIso = normalizeExpirationDate(expirationDate);

    // Verificar se produto existe e pertence ao usuário
    const productResult = await query(
      'SELECT user_id FROM products WHERE id = $1',
      [id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    if (productResult.rows[0].user_id !== req.userId) {
      return res.status(403).json({ error: 'Você não tem permissão para editar este produto' });
    }

    // Se não houverem lances, atualizamos também o current_price para refletir o novo inicial
    const bidsCountResult = await query('SELECT COUNT(*)::int AS cnt FROM bids WHERE product_id = $1', [id]);
    const bidsCount = bidsCountResult.rows[0]?.cnt || 0;

    const shouldUpdateCurrent = bidsCount === 0 ? 1 : 0; // 1 = update current_price to new initialPrice

    const result = await query(
      `UPDATE products 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           initial_price = COALESCE($3, initial_price),
           current_price = CASE WHEN $7 = 1 THEN COALESCE($3, current_price) ELSE current_price END,
           expiration_date = COALESCE($4, expiration_date),
           image_url = COALESCE($5, image_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING id, title, description, initial_price, current_price, user_id,
                 expiration_date::text AS expiration_date, image_url, status, created_at, updated_at`,
      [title, description, initialPrice, expirationIso, imageUrl, id, shouldUpdateCurrent]
    );

    const updatedRow = result.rows[0];
    try {
      if (updatedRow && updatedRow.id && updatedRow.expiration_date) {
        const match = String(updatedRow.expiration_date).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
        let when: Date | null = null;
        if (match) {
          const year = Number(match[1]);
          const month = Number(match[2]);
          const day = Number(match[3]);
          const hh = Number(match[4]);
          const mm = Number(match[5]);
          const ss = match[6] ? Number(match[6]) : 0;
          when = new Date(year, month - 1, day, hh, mm, ss, 0);
        } else {
          const parsed = new Date(String(updatedRow.expiration_date));
          if (!Number.isNaN(parsed.getTime())) when = parsed;
        }

        if (when) {
          console.log(`DEBUG: scheduling updated product ${updatedRow.id} -> raw='${updatedRow.expiration_date}' -> when='${when.toISOString()}'`);
          console.log(`DEBUG: scheduling delay ms=${when.getTime() - Date.now()}`);
          schedule(Number(updatedRow.id), when).catch(() => {});
        }
      }
    } catch {}

    return res.status(200).json({
      message: 'Produto atualizado com sucesso',
      product: updatedRow,
    });
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    return res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const { id } = req.params;

    // Verificar se produto existe e pertence ao usuário
    const productResult = await query(
      'SELECT user_id FROM products WHERE id = $1',
      [id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    if (productResult.rows[0].user_id !== req.userId) {
      return res.status(403).json({ error: 'Você não tem permissão para deletar este produto' });
    }

    await query(
      'DELETE FROM products WHERE id = $1',
      [id]
    );

    return res.status(200).json({
      message: 'Produto deletado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao deletar produto:', error);
    return res.status(500).json({ error: 'Erro ao deletar produto' });
  }
};

export const getUserProducts = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const result = await query(
      `SELECT id, title, description, initial_price, current_price, 
              expiration_date::text AS expiration_date, image_url, status, user_id, created_at, updated_at
       FROM products 
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.userId]
    );

    return res.status(200).json({
      products: result.rows,
    });
  } catch (error) {
    console.error('Erro ao buscar produtos do usuário:', error);
    return res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
};

export const getUserBids = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const result = await query(
      `SELECT b.id, b.amount, b.created_at,
              p.id AS product_id, p.title, p.description, p.initial_price, p.current_price,
              p.expiration_date::text AS expiration_date, p.image_url, p.status, p.user_id
       FROM bids b
       INNER JOIN products p ON p.id = b.product_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [req.userId]
    );

    return res.status(200).json({
      bids: result.rows,
    });
  } catch (error) {
    console.error('Erro ao buscar lances do usuário:', error);
    return res.status(500).json({ error: 'Erro ao buscar lances' });
  }
};

export const placeBid = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const { id } = req.params;
    const { amount } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Informe um valor de lance válido' });
    }

    const productResult = await query(
      `SELECT id, title, user_id, status, initial_price, current_price, expiration_date
       FROM products WHERE id = $1`,
      [id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    const product = productResult.rows[0];

    if (product.user_id === req.userId) {
      return res.status(403).json({ error: 'Você não pode dar lance no seu próprio leilão' });
    }

    if (product.status !== 'active') {
      return res.status(400).json({ error: 'Leilão não está ativo' });
    }

    const expiration = new Date(product.expiration_date);
    if (expiration.getTime() < Date.now()) {
      return res.status(400).json({ error: 'Leilão já expirou' });
    }

    const currentPrice = Number(product.current_price ?? product.initial_price ?? 0);
    if (Number(amount) <= currentPrice) {
      return res.status(400).json({ error: 'O lance deve ser maior que o atual' });
    }

    const previousHighestBid = await getHighestBidForProduct(Number(id));

    await query(
      'INSERT INTO bids (product_id, user_id, amount) VALUES ($1, $2, $3)',
      [id, req.userId, amount]
    );

    const updated = await query(
      `UPDATE products
       SET current_price = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, title, description, initial_price, current_price, user_id,
                 expiration_date::text AS expiration_date, image_url, status, created_at, updated_at`,
      [amount, id]
    );

    const updatedProduct = updated.rows[0];

    await notifyAuctionBid({
      productId: Number(id),
      productTitle: updatedProduct?.title ?? product.title ?? `Leilão ${id}`,
      ownerId: Number(product.user_id),
      bidderId: Number(req.userId),
      previousHighestBidderId: previousHighestBid ? Number(previousHighestBid.user_id) : null,
      bidAmount: Number(amount),
    });

    return res.status(200).json({
      message: 'Lance registrado com sucesso',
      product: updatedProduct,
    });
  } catch (error) {
    console.error('Erro ao registrar lance:', error);
    return res.status(500).json({ error: 'Erro ao registrar lance' });
  }
};
