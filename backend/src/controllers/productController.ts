import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getAllProducts = async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      `SELECT id, title, description, initial_price, current_price, user_id,
              expiration_date, image_url, status, created_at, updated_at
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
              expiration_date, image_url, status, user_id, created_at, updated_at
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

    if (!title || !initialPrice || !expirationDate) {
      return res.status(400).json({ 
        error: 'Título, preço inicial e data de expiração são obrigatórios' 
      });
    }

    const result = await query(
      `INSERT INTO products 
       (title, description, initial_price, current_price, expiration_date, image_url, user_id, status)
       VALUES ($1, $2, $3, $3, $4, $5, $6, 'active')
       RETURNING *`,
      [title, description || null, initialPrice, expirationDate, imageUrl || null, req.userId]
    );

    return res.status(201).json({
      message: 'Produto criado com sucesso',
      product: result.rows[0],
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
       RETURNING *`,
      [title, description, initialPrice, expirationDate, imageUrl, id, shouldUpdateCurrent]
    );

    return res.status(200).json({
      message: 'Produto atualizado com sucesso',
      product: result.rows[0],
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
              expiration_date, image_url, status, user_id, created_at, updated_at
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
              p.expiration_date, p.image_url, p.status, p.user_id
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
      `SELECT id, user_id, status, initial_price, current_price, expiration_date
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

    await query(
      'INSERT INTO bids (product_id, user_id, amount) VALUES ($1, $2, $3)',
      [id, req.userId, amount]
    );

    const updated = await query(
      `UPDATE products SET current_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [amount, id]
    );

    return res.status(200).json({
      message: 'Lance registrado com sucesso',
      product: updated.rows[0],
    });
  } catch (error) {
    console.error('Erro ao registrar lance:', error);
    return res.status(500).json({ error: 'Erro ao registrar lance' });
  }
};
