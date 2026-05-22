import { Platform } from 'react-native';
import { storageService } from '../utils/storage';
import api from './api';

let tokenRefreshUnsubscribe: (() => void) | null = null;

const loadMessaging = () => {
  try {
    return require('@react-native-firebase/messaging').default;
  } catch {
    return null;
  }
};

const registerTokenOnBackend = async (fcmToken: string) => {
  await api.post('/notifications/device-token', {
    fcmToken,
    platform: Platform.OS,
    deviceName: Platform.OS,
  });
};

export const syncPushNotificationToken = async () => {
  if (Platform.OS === 'web') {
    return null;
  }

  const messaging = loadMessaging();
  if (!messaging) {
    console.warn('Firebase Messaging nativo não está disponível neste ambiente.');
    return null;
  }

  const isAuthenticated = !!(await storageService.getToken());
  if (!isAuthenticated) {
    return null;
  }

  await messaging().registerDeviceForRemoteMessages();

  const authorizationStatus = await messaging().requestPermission();
  const isEnabled =
    authorizationStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authorizationStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (!isEnabled) {
    return null;
  }

  const fcmToken = await messaging().getToken();
  if (fcmToken) {
    await registerTokenOnBackend(fcmToken);
  }

  if (!tokenRefreshUnsubscribe) {
    tokenRefreshUnsubscribe = messaging().onTokenRefresh(async (nextToken: string) => {
      try {
        if (await storageService.getToken()) {
          await registerTokenOnBackend(nextToken);
        }
      } catch (error) {
        console.error('Erro ao atualizar token FCM:', error);
      }
    });
  }

  return fcmToken;
};

export const clearPushNotificationListeners = () => {
  if (tokenRefreshUnsubscribe) {
    tokenRefreshUnsubscribe();
    tokenRefreshUnsubscribe = null;
  }
};