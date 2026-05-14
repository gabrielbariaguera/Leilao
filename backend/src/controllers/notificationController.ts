import { Response } from 'express';
import { query } from '../config/database';
import { sendMulticastNotification } from '../config/firebase';
import { AuthRequest } from '../middleware/auth';

export const sendPromotionNotification = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const { productId, title, message, targetUsers } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        error: 'Título e mensagem são obrigatórios',
      });
    }

    // Buscar tokens dos dispositivos dos usuários alvo
    const usersQuery = targetUsers
      ? `SELECT fcm_token FROM device_tokens WHERE user_id = ANY($1) AND fcm_token IS NOT NULL`
      : `SELECT fcm_token FROM device_tokens WHERE fcm_token IS NOT NULL`;

    const params = targetUsers ? [targetUsers] : [];
    const tokensResult = await query(usersQuery, params);

    const tokens = tokensResult.rows
      .map((row) => row.fcm_token)
      .filter((token) => token !== null);

    if (tokens.length === 0) {
      return res.status(400).json({
        error: 'Nenhum dispositivo disponível para notificação',
      });
    }

    // Enviar notificações
    const data = productId ? { productId: String(productId) } : undefined;
    await sendMulticastNotification(tokens, title, message, data);

    // Salvar registro de notificação no banco
    if (targetUsers) {
      for (const userId of targetUsers) {
        await query(
          `INSERT INTO notifications (user_id, title, message, type, product_id)
           VALUES ($1, $2, $3, $4, $5)`,
          [userId, title, message, 'promotion', productId || null]
        );
      }
    }

    return res.status(200).json({
      message: `Notificação enviada para ${tokens.length} dispositivos`,
      sentTo: tokens.length,
    });
  } catch (error) {
    console.error('Erro ao enviar notificação:', error);
    return res.status(500).json({ error: 'Erro ao enviar notificação' });
  }
};

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const result = await query(
      `SELECT id, title, message, type, product_id, is_read, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [req.userId]
    );

    return res.status(200).json({
      notifications: result.rows,
    });
  } catch (error) {
    console.error('Erro ao buscar notificações:', error);
    return res.status(500).json({ error: 'Erro ao buscar notificações' });
  }
};

export const markNotificationAsRead = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const { notificationId } = req.params;

    // Verificar se notificação pertence ao usuário
    const notifResult = await query(
      'SELECT user_id FROM notifications WHERE id = $1',
      [notificationId]
    );

    if (notifResult.rows.length === 0) {
      return res.status(404).json({ error: 'Notificação não encontrada' });
    }

    if (notifResult.rows[0].user_id !== req.userId) {
      return res.status(403).json({
        error: 'Você não tem permissão para acessar esta notificação',
      });
    }

    await query(
      'UPDATE notifications SET is_read = TRUE WHERE id = $1',
      [notificationId]
    );

    return res.status(200).json({
      message: 'Notificação marcada como lida',
    });
  } catch (error) {
    console.error('Erro ao marcar notificação como lida:', error);
    return res.status(500).json({ error: 'Erro ao atualizar notificação' });
  }
};
