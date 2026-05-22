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

    const uniqueTokens = [...new Set(deviceTokens.filter(Boolean))];

    if (uniqueTokens.length === 0) {
      return { successCount: 0, failureCount: 0 };
    }

    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < uniqueTokens.length; i += 500) {
      const tokensChunk = uniqueTokens.slice(i, i + 500);

      // Use HTTP v1-compatible API to avoid legacy /batch endpoint issues.
      const response = await admin.messaging().sendEachForMulticast({
        notification: {
          title,
          body,
        },
        data,
        tokens: tokensChunk,
      });

      successCount += response.successCount;
      failureCount += response.failureCount;
    }

    console.log(`✅ Notificações enviadas para ${successCount} dispositivos (${failureCount} falhas)`);
    return { successCount, failureCount };
  } catch (error) {
    console.error('❌ Erro ao enviar notificações em massa:', error);
    throw error;
  }
};
