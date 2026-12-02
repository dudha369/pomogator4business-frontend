import { API_BASE_URL } from '@/shared/api/config';

/** Итог диагностики после сбоя запроса «без ответа». */
export type Diagnosis =
  | 'offline' // у пользователя нет связи (или хостинг страницы недоступен)
  | 'server_down' // страница грузится, сервер не отвечает вообще
  | 'server_starting' // что-то отвечает без CORS (прокси хостинга) или молчит: сервер просыпается
  | 'alive'; // сервер отвечает: сбой был разовым

interface Deps {
  fetchImpl?: typeof fetch;
  online?: boolean;
  /** Источник самой страницы (Firebase). */
  origin?: string;
  apiBase?: string;
  timeoutMs?: number;
}

const STARTING_STATUSES = new Set([502, 503, 504]);

async function probe(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response | 'fail' | 'timeout'> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    return await fetchImpl(url, {
      ...init,
      cache: 'no-store',
      signal: controller.signal,
    });
  } catch {
    return timedOut ? 'timeout' : 'fail';
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Почему запрос не получил ответа. Порядок важен и идёт от дешёвого к точному:
 *  1. `navigator.onLine` — устройство без сети;
 *  2. свой источник страницы — не ответил: интернета нет (или он заблокирован);
 *  3. `GET /health` бэкенда обычным запросом — ответил: сервер жив;
 *  4. тот же адрес с `no-cors`: прокси хостинга при пробуждении сервиса отвечает
 *     502/503 БЕЗ CORS-заголовков, браузер скрывает такой ответ от скрипта, но
 *     `no-cors` не отклоняется. «Что-то ответило» = сервер просыпается;
 *     «отклонено сразу» = до сервера не достучаться.
 * Молчание дольше таймаута тоже считается пробуждением: мёртвый хост обычно
 * отклоняет запрос сразу (DNS, отказ соединения), а спящий — держит.
 */
export async function diagnose(deps: Deps = {}): Promise<Diagnosis> {
  const {
    fetchImpl = (...args) => fetch(...args),
    online = navigator.onLine,
    origin = location.origin,
    apiBase = API_BASE_URL,
    timeoutMs = 5000,
  } = deps;

  if (!online) return 'offline';

  const own = await probe(
    fetchImpl,
    `${origin}/`,
    { method: 'HEAD' },
    timeoutMs,
  );
  if (typeof own === 'string') return 'offline';

  const health = `${apiBase}/health`;
  const cors = await probe(fetchImpl, health, { method: 'GET' }, timeoutMs);
  if (cors === 'timeout') return 'server_starting';
  if (typeof cors !== 'string') {
    return STARTING_STATUSES.has(cors.status) ? 'server_starting' : 'alive';
  }

  const raw = await probe(
    fetchImpl,
    health,
    { method: 'GET', mode: 'no-cors' },
    timeoutMs,
  );
  return raw === 'fail' ? 'server_down' : 'server_starting';
}
