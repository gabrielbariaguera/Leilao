import { storageService } from '../utils/storage';
import api from './api';
import { syncPushNotificationToken } from './pushNotificationService';

interface LoginResponse {
  message: string;
  user: {
    id: number;
    email: string;
    name: string;
  };
  token: string;
}

interface SignupResponse {
  message: string;
  user: {
    id: number;
    email: string;
    name: string;
  };
  token: string;
}

export const authService = {
  async signup(
    email: string,
    password: string,
    name: string,
    phone?: string
  ): Promise<LoginResponse> {
    try {
      const response = await api.post<SignupResponse>('/auth/signup', {
        email,
        password,
        name,
        phone,
      });

      const { token, user } = response.data;

      // Salvar token e usuário
      await storageService.setToken(token);
      await storageService.setUser(user);
      void syncPushNotificationToken();

      return {
        message: response.data.message,
        user,
        token,
      };
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao fazer cadastro';
      throw new Error(message);
    }
  },

  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await api.post<LoginResponse>('/auth/login', {
        email,
        password,
      });

      const { token, user } = response.data;

      // Salvar token e usuário
      await storageService.setToken(token);
      await storageService.setUser(user);
      void syncPushNotificationToken();

      return {
        message: response.data.message,
        user,
        token,
      };
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao fazer login';
      throw new Error(message);
    }
  },

  async getMe() {
    try {
      const response = await api.get('/auth/me');
      return response.data.user;
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao buscar dados do usuário';
      throw new Error(message);
    }
  },

  async updateProfile(payload: { name?: string; phone?: string }) {
    try {
      const response = await api.patch('/auth/me', payload);
      const user = response.data.user;
      await storageService.setUser(user);
      return user;
    } catch (error: any) {
      const message =
        error.response?.data?.error || 'Erro ao atualizar perfil';
      throw new Error(message);
    }
  },

  async logout() {
    await storageService.clearAll();
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await storageService.getToken();
    return !!token;
  },
};
