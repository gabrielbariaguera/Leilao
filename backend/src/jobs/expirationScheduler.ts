import { query } from '../config/database';
import { closeAuction } from '../services/notificationService';

type TimerMap = Map<number, ReturnType<typeof setTimeout>>;

const timers: TimerMap = new Map();

const scheduleTimer = (productId: number, when: Date) => {
  const now = new Date();
  let delay = when.getTime() - now.getTime();

  if (delay <= 0) {
    // execute immediately
    void closeAuction(productId).catch((err) => console.error('Erro fechando leilão imediato:', err));
    return;
  }

  // Node's setTimeout maximum delay is a signed 32-bit int (~24.85 days).
  // If delay exceeds that, schedule chained timeouts to avoid overflow.
  const MAX_TIMEOUT = 2147483647; // 2^31-1

  if (timers.has(productId)) {
    clearTimeout(timers.get(productId)!);
  }

  if (delay <= MAX_TIMEOUT) {
    const t = setTimeout(() => {
      void closeAuction(productId).catch((err) => console.error('Erro fechando leilão agendado:', err));
      timers.delete(productId);
    }, delay);
    timers.set(productId, t);
  } else {
    // schedule a max-length timeout, then reschedule the remaining time
    const t = setTimeout(() => {
      // after MAX_TIMEOUT ms, try scheduling again for the remaining time
      timers.delete(productId);
      scheduleTimer(productId, when);
    }, MAX_TIMEOUT);
    timers.set(productId, t);
  }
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
    // parse expiration_date safely (format: YYYY-MM-DD HH:MM:SS or ISO)
    const raw = String(row.expiration_date);
    let when: Date;
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const hh = Number(match[4]);
      const mm = Number(match[5]);
      const ss = match[6] ? Number(match[6]) : 0;
      when = new Date(year, month - 1, day, hh, mm, ss, 0);
    } else {
      when = new Date(raw);
    }
    console.log(`DEBUG: scheduler init product ${row.id} raw='${raw}' -> when='${when.toISOString()}' delayMs=${when.getTime()-Date.now()}`);
    scheduleTimer(Number(row.id), when);
  }
};

export default {
  start,
  schedule,
  cancelSchedule,
};
