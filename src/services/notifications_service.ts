import api from './api';

export type NotificationItem = {
  id: number;
  title: string;
  message: string;
  type: string;
  product_id?: number | null;
  is_read: boolean;
  created_at: string;
};

export const notificationsService = {
  async getAll(): Promise<NotificationItem[]> {
    try {
      const response = await api.get('/notifications');
      return response.data.notifications ?? [];
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erro ao buscar notificações';
      throw new Error(message);
    }
  },

  async markAsRead(notificationId: number | string): Promise<void> {
    try {
      await api.put(`/notifications/${notificationId}/read`);
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erro ao marcar notificação como lida';
      throw new Error(message);
    }
  },

  async clearAll(): Promise<void> {
    try {
      await api.delete('/notifications');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erro ao limpar notificações';
      throw new Error(message);
    }
  },
};
