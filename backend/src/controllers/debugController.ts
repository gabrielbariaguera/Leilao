import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { closeAuction } from '../services/notificationService';

export const listExpiringSoon = async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      `SELECT id, title, expiration_date FROM products WHERE status = 'active' AND expiration_date > NOW() AND expiration_date <= NOW() + INTERVAL '1 day' ORDER BY expiration_date ASC LIMIT 50`
    );

    return res.status(200).json({ products: result.rows });
  } catch (error) {
    console.error('Erro listando expiring soon:', error);
    return res.status(500).json({ error: 'Erro ao listar leilões próximos' });
  }
};

export const forceClose = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await closeAuction(Number(id));
    if (!result) return res.status(404).json({ error: 'Produto não encontrado ou já fechado' });
    return res.status(200).json({ message: 'Leilão fechado', result });
  } catch (error) {
    console.error('Erro forçando fechamento:', error);
    return res.status(500).json({ error: 'Erro ao forçar fechamento' });
  }
};
