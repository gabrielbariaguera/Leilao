import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosInstance } from 'axios';

import Constants from 'expo-constants';

// Resolve API base URL in this order:
// 1. EXPO_PUBLIC_API_BASE_URL env (if provided)
// 2. Expo debuggerHost (derive IP) when running in Expo dev on device
// 3. expo config extra.apiUrl (if set)
// 4. fallback to localhost
let API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || '';

if (!API_BASE_URL) {
  // Try expo constants (debuggerHost is like '192.168.100.21:8082')
  const manifest: any = Constants.manifest || Constants.expoConfig;
  const debuggerHost = manifest?.debuggerHost || manifest?.hostUri || null;

  if (debuggerHost && typeof debuggerHost === 'string') {
    const host = debuggerHost.split(':')[0];
    API_BASE_URL = `http://${host}:3000`;
  } else if (manifest?.extra?.apiUrl) {
    API_BASE_URL = manifest.extra.apiUrl;
  } else {
    API_BASE_URL = 'http://localhost:3000';
  }
}

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Interceptador para adicionar token em requisições
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Erro ao obter token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptador para erro 401 (token expirado)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expirado, limpar e redirecionar para login
      try {
        await AsyncStorage.removeItem('@auth_token');
        await AsyncStorage.removeItem('@user_data');
        // Você pode disparar um evento ou contexto para redirecionar
      } catch (e) {
        console.error('Erro ao limpar storage:', e);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
