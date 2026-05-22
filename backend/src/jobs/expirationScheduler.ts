import { query } from '../config/database';
import { closeAuction } from '../services/notificationService';

type TimerMap = Map<number, ReturnType<typeof setTimeout>>;

const timers: TimerMap = new Map();

const scheduleTimer = (productId: number, when: Date) => {
  const now = new Date();
  const delay = when.getTime() - now.getTime();

  if (delay <= 0) {
    // execute immediately
    void closeAuction(productId).catch((err) => console.error('Erro fechando leilão imediato:', err));
    return;
  }

  if (timers.has(productId)) {
    clearTimeout(timers.get(productId)!);
  }

  const t = setTimeout(() => {
    void closeAuction(productId).catch((err) => console.error('Erro fechando leilão agendado:', err));
    timers.delete(productId);
  }, delay);

  timers.set(productId, t);
};

export const cancelSchedule = (productId: number) => {
  const t = timers.get(productId);
  if (t) {
    clearTimeout(t);
    timers.delete(productId);
  }
};

export const schedule = async (productId: number, when: Date) => {
  scheduleTimer(productId, when);
};

export const start = async () => {
  // load active products with future expiration_date
  const result = await query(
    `SELECT id, expiration_date FROM products WHERE status = 'active' AND expiration_date > NOW()`
  );

  for (const row of result.rows as { id: number; expiration_date: string }[]) {
    const when = new Date(row.expiration_date);
    scheduleTimer(Number(row.id), when);
  }
};

export default {
  start,
  schedule,
  cancelSchedule,
};
