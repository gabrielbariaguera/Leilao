import { Platform } from 'react-native';
import { storageService } from '../utils/storage';
import api from './api';

let tokenRefreshUnsubscribe: (() => void) | null = null;
let foregroundMessageUnsubscribe: (() => void) | null = null;
let androidChannelId: string | null = null;

const loadMessaging = () => {
  try {
    return require('@react-native-firebase/messaging').default;
  } catch {
    return null;
  }
};

const loadNotifee = () => {
  try {
    return require('@notifee/react-native').default;
  } catch {
    return null;
  }
};

const showForegroundNotification = async (title: string, body: string, data?: Record<string, string>) => {
  const notifee = loadNotifee();
  if (!notifee) {
    return;
  }

  let channelId = androidChannelId;
  if (Platform.OS === 'android' && !channelId) {
    channelId = await notifee.createChannel({
      id: 'default',
      name: 'Notificacoes',
      importance: 4,
    });
    androidChannelId = channelId;
  }

  await notifee.displayNotification({
    title,
    body,
    data,
    android: Platform.OS === 'android' ? { channelId: channelId || 'default', pressAction: { id: 'default' } } : undefined,
  });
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

export const startForegroundNotificationListener = async () => {
  if (Platform.OS === 'web') {
    return;
  }

  if (foregroundMessageUnsubscribe) {
    return;
  }

  const messaging = loadMessaging();
  if (!messaging) {
    return;
  }

  foregroundMessageUnsubscribe = messaging().onMessage(async (remoteMessage: any) => {
    const title = remoteMessage?.notification?.title || remoteMessage?.data?.title || 'Nova notificação';
    const body = remoteMessage?.notification?.body || remoteMessage?.data?.message || 'Você recebeu uma atualização.';
    const data = remoteMessage?.data;

    await showForegroundNotification(title, body, data);
  });
};

export const clearPushNotificationListeners = () => {
  if (foregroundMessageUnsubscribe) {
    foregroundMessageUnsubscribe();
    foregroundMessageUnsubscribe = null;
  }

  if (tokenRefreshUnsubscribe) {
    tokenRefreshUnsubscribe();
    tokenRefreshUnsubscribe = null;
  }
};