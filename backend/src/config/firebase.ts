import dotenv from 'dotenv';
import admin from 'firebase-admin';

dotenv.config();

let firebaseApp: admin.app.App | null = null;

export const initializeFirebase = () => {
  if (firebaseApp) {
    return firebaseApp;
  }

  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const projectId = process.env.FIREBASE_PROJECT_ID;

  if (!privateKey || !clientEmail || !projectId) {
    console.warn('⚠️  Firebase não configurado. Notificações FCM desabilitadas.');
    return null;
  }

  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
    });

    console.log('✅ Firebase Cloud Messaging inicializado');
    return firebaseApp;
  } catch (error) {
    console.error('❌ Erro ao inicializar Firebase:', error);
    return null;
  }
};

export const sendNotification = async (
  deviceToken: string,
  title: string,
  body: string,
  data?: Record<string, string>
) => {
  try {
    const app = firebaseApp || initializeFirebase();
    if (!app) {
      console.warn('Firebase não disponível para enviar notificação');
      return null;
    }

    const message = {
      notification: {
        title,
        body,
      },
      data,
      token: deviceToken,
    };

    const response = await admin.messaging().send(message);
    console.log('✅ Notificação enviada:', response);
    return response;
  } catch (error) {
    console.error('❌ Erro ao enviar notificação:', error);
    throw error;
  }
};

export const sendMulticastNotification = async (
  deviceTokens: string[],
  title: string,
  body: string,
  data?: Record<string, string>
) => {
  try {
    const app = firebaseApp || initializeFirebase();
    if (!app) {
      console.warn('Firebase não disponível para enviar notificação');
      return null;
    }

    const message = {
      notification: {
        title,
        body,
      },
      data,
    };

    const response = await admin.messaging().sendMulticast({
      ...message,
      tokens: deviceTokens,
    });

    console.log(`✅ Notificações enviadas para ${response.successCount} dispositivos`);
    return response;
  } catch (error) {
    console.error('❌ Erro ao enviar notificações em massa:', error);
    throw error;
  }
};
