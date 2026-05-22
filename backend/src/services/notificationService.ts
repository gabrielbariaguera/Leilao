import { query } from '../config/database';
import { sendMulticastNotification } from '../config/firebase';

export type NotificationType = 'promotion' | 'update' | 'bid_update' | 'auction_expired' | 'outbid';

export type NotificationInput = {
  title: string;
  message: string;
  type: NotificationType;
  productId?: number | string | null;
  userIds: Array<number | string>;
  data?: Record<string, string>;
};

type DeviceTokenRow = {
  fcm_token: string | null;
};

type HighestBidRow = {
  user_id: number;
  amount: string | number;
};

type ExpiredProductRow = {
  id: number;
  title: string;
  user_id: number;
  initial_price: string | number;
  current_price: string | number | null;
  expiration_date: string;
};

const normalizeUserIds = (userIds: Array<number | string>) => {
  return [...new Set(userIds.map((userId) => Number(userId)).filter((userId) => Number.isInteger(userId) && userId > 0))];
};

const getDeviceTokensForUsers = async (userIds: Array<number | string>) => {
  const normalizedUserIds = normalizeUserIds(userIds);

  if (normalizedUserIds.length === 0) {
    return [] as string[];
  }

  const result = await query(
    `SELECT DISTINCT fcm_token
     FROM device_tokens
     WHERE user_id = ANY($1::int[])
       AND fcm_token IS NOT NULL`,
    [normalizedUserIds]
  );

  return (result.rows as DeviceTokenRow[])
    .map((row) => row.fcm_token)
    .filter((token): token is string => Boolean(token));
};

const persistNotificationRecords = async (input: NotificationInput) => {
  const normalizedUserIds = normalizeUserIds(input.userIds);

  if (normalizedUserIds.length === 0) {
    return;
  }

  await Promise.all(
    normalizedUserIds.map((userId) =>
      query(
        `INSERT INTO notifications (user_id, title, message, type, product_id)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, input.title, input.message, input.type, input.productId ?? null]
      )
    )
  );
};

export const dispatchNotificationToUsers = async (input: NotificationInput) => {
  const tokens = await getDeviceTokensForUsers(input.userIds);

  if (tokens.length > 0) {
    await sendMulticastNotification(tokens, input.title, input.message, input.data);
  }

  await persistNotificationRecords(input);

  return {
    deliveredToDevices: tokens.length,
    storedForUsers: normalizeUserIds(input.userIds).length,
  };
};

export const registerDeviceToken = async (
  userId: number,
  fcmToken: string,
  deviceName?: string,
  platform?: string
) => {
  await query('DELETE FROM device_tokens WHERE fcm_token = $1', [fcmToken]);

  const result = await query(
    `INSERT INTO device_tokens (user_id, fcm_token, device_name, platform)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, fcm_token, device_name, platform, created_at, updated_at`,
    [userId, fcmToken, deviceName || null, platform || null]
  );

  return result.rows[0];
};

export const notifyAuctionBid = async (params: {
  productId: number;
  productTitle: string;
  ownerId: number;
  bidderId: number;
  previousHighestBidderId?: number | null;
  bidAmount: number;
}) => {
  const tasks: Array<Promise<unknown>> = [];

  if (params.ownerId !== params.bidderId) {
    tasks.push(
      dispatchNotificationToUsers({
        title: 'Novo lance no seu leilão',
        message: `Recebemos um lance de R$ ${params.bidAmount.toFixed(2)} em "${params.productTitle}".`,
        type: 'bid_update',
        productId: params.productId,
        userIds: [params.ownerId],
        data: {
          productId: String(params.productId),
          type: 'bid_update',
          bidAmount: String(params.bidAmount),
        },
      })
    );
  }

  if (
    params.previousHighestBidderId &&
    params.previousHighestBidderId !== params.bidderId &&
    params.previousHighestBidderId !== params.ownerId
  ) {
    tasks.push(
      dispatchNotificationToUsers({
        title: 'Seu lance foi superado',
        message: `Alguém deu um lance maior no leilão "${params.productTitle}".`,
        type: 'outbid',
        productId: params.productId,
        userIds: [params.previousHighestBidderId],
        data: {
          productId: String(params.productId),
          type: 'outbid',
          bidAmount: String(params.bidAmount),
        },
      })
    );
  }

  await Promise.all(tasks);
};

export const getHighestBidForProduct = async (productId: number) => {
  const result = await query(
    `SELECT user_id, amount
     FROM bids
     WHERE product_id = $1
     ORDER BY amount DESC, created_at ASC
     LIMIT 1`,
    [productId]
  );

  return ((result.rows as HighestBidRow[]) || [])[0] || null;
};

export const processExpiredAuctions = async () => {
  const expiredProducts = await query(
    `SELECT id FROM products WHERE status = 'active' AND expiration_date <= NOW()`
  );

  let processedCount = 0;
  for (const p of expiredProducts.rows as { id: number }[]) {
    try {
      await closeAuction(Number(p.id));
      processedCount += 1;
    } catch (err) {
      console.error('Erro fechando leilão no batch:', err);
    }
  }

  return {
    scanned: expiredProducts.rows.length,
    processed: processedCount,
  };
};

export const closeAuction = async (productId: number) => {
  console.log(`⏳ Fechando leilão ${productId}...`);
  // Atomically mark as finished and return product row
  const updated = await query(
    `UPDATE products
     SET status = 'finished', updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
       AND status = 'active'
     RETURNING id, title, user_id, initial_price, current_price, expiration_date`,
    [productId]
  );

  if (updated.rows.length === 0) {
    console.log(`ℹ️ Leilão ${productId} já estava fechado ou não encontrado.`);
    // nothing to do (already closed or not found)
    return null;
  }

  const product = updated.rows[0] as ExpiredProductRow;

  const highestBid = await getHighestBidForProduct(product.id);
  const winnerId = highestBid ? Number(highestBid.user_id) : null;
  const finalAmount = highestBid
    ? Number(highestBid.amount)
    : Number(product.current_price ?? product.initial_price ?? 0);

  const result = await dispatchNotificationToUsers({
    title: 'Seu leilão expirou',
    message: highestBid
      ? `O leilão "${product.title}" expirou com lance final de R$ ${finalAmount.toFixed(2)}.`
      : `O leilão "${product.title}" expirou sem lances.`,
    type: 'auction_expired',
    productId: product.id,
    userIds: winnerId && winnerId !== product.user_id ? [product.user_id, winnerId] : [product.user_id],
    data: {
      productId: String(product.id),
      type: 'auction_expired',
      status: 'finished',
      finalAmount: String(finalAmount),
    },
  });

  console.log(`✅ Leilão ${productId} fechado. Notificações tentadas para ${result.deliveredToDevices} dispositivos; armazenadas para ${result.storedForUsers} usuários.`);

  return { productId: product.id, winnerId, finalAmount };
};