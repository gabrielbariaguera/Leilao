import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { dispatchNotificationToUsers, registerDeviceToken } from '../services/notificationService';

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

    const usersResult = targetUsers?.length
      ? targetUsers
      : (await query('SELECT DISTINCT user_id FROM device_tokens WHERE fcm_token IS NOT NULL')).rows.map((row: { user_id: number }) => row.user_id);

    await dispatchNotificationToUsers({
      title,
      message,
      type: 'promotion',
      productId: productId || null,
      userIds: usersResult,
      data: productId
        ? { productId: String(productId), type: 'promotion' }
        : { type: 'promotion' },
    });

    return res.status(200).json({
      message: 'Notificação enviada com sucesso',
    });
  } catch (error) {
    console.error('Erro ao enviar notificação:', error);
    return res.status(500).json({ error: 'Erro ao enviar notificação' });
  }
};

export const registerDeviceTokenController = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const { fcmToken, deviceName, platform } = req.body;

    if (!fcmToken) {
      return res.status(400).json({ error: 'Token FCM é obrigatório' });
    }

    const deviceToken = await registerDeviceToken(
      req.userId,
      fcmToken,
      deviceName,
      platform
    );

    return res.status(201).json({
      message: 'Token registrado com sucesso',
      deviceToken,
    });
  } catch (error) {
    console.error('Erro ao registrar token:', error);
    return res.status(500).json({ error: 'Erro ao registrar token' });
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

export const clearNotifications = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const result = await query('DELETE FROM notifications WHERE user_id = $1', [req.userId]);

    return res.status(200).json({
      message: 'Notificações limpas com sucesso',
      deletedCount: result.rowCount ?? 0,
    });
  } catch (error) {
    console.error('Erro ao limpar notificações:', error);
    return res.status(500).json({ error: 'Erro ao limpar notificações' });
  }
};
