import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { diagnose } from '@/shared/lib/diagnoseNetwork';

const ORIGIN = 'https://app.test';
const API = 'https://api.test';

type Handler = (url: string, init: RequestInit) => Promise<Response>;

/** fetch, который понимает `signal`: зависший запрос завершается по таймауту. */
function makeFetch(handler: Handler): typeof fetch {
  return ((url: string, init: RequestInit = {}) =>
    new Promise<Response>((resolve, reject) => {
      init.signal?.addEventListener('abort', () =>
        reject(new DOMException('aborted', 'AbortError')),
      );
      handler(url, init).then(resolve, reject);
    })) as typeof fetch;
}

const hang: Handler = () => new Promise(() => {});
const refuse: Handler = () => Promise.reject(new TypeError('Failed to fetch'));
const ok =
  (status = 200): Handler =>
  () =>
    Promise.resolve(new Response(null, { status }));

function run(handler: Handler, online = true) {
  const calls: string[] = [];
  const fetchImpl = makeFetch((url, init) => {
    calls.push(
      `${init.method} ${url}${init.mode === 'no-cors' ? ' (no-cors)' : ''}`,
    );
    return handler(url, init);
  });
  const result = diagnose({
    fetchImpl,
    online,
    origin: ORIGIN,
    apiBase: API,
    timeoutMs: 1000,
  });
  return { result, calls };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('diagnose', () => {
  it('нет сети на устройстве: запросов вообще не делаем', async () => {
    const { result, calls } = run(ok(), false);
    expect(await result).toBe('offline');
    expect(calls).toEqual([]);
  });

  it('свой источник страницы не отвечает: нет интернета', async () => {
    const { result, calls } = run(refuse);
    expect(await result).toBe('offline');
    expect(calls).toEqual([`HEAD ${ORIGIN}/`]);
  });

  it('свой источник молчит дольше таймаута: тоже нет интернета', async () => {
    const { result } = run(hang);
    await vi.advanceTimersByTimeAsync(1000);
    expect(await result).toBe('offline');
  });

  it('бэкенд отвечает обычным запросом: сервер жив, сбой был разовым', async () => {
    const { result } = run(ok());
    expect(await result).toBe('alive');
  });

  it('health отвечает 502/503/504 с CORS: сервер запускается', async () => {
    for (const status of [502, 503, 504]) {
      const { result } = run((url) =>
        url.startsWith(API) ? ok(status)(url, {}) : ok()(url, {}),
      );
      expect(await result).toBe('server_starting');
    }
  });

  it('прокси без CORS: обычный запрос отклонён, no-cors отвечает: сервер запускается', async () => {
    const { result, calls } = run((url, init) => {
      if (!url.startsWith(API)) return ok()(url, init);
      return init.mode === 'no-cors' ? ok(503)(url, init) : refuse(url, init);
    });
    expect(await result).toBe('server_starting');
    expect(calls).toEqual([
      `HEAD ${ORIGIN}/`,
      `GET ${API}/health`,
      `GET ${API}/health (no-cors)`,
    ]);
  });

  it('и обычный, и no-cors запросы отклонены сразу: сервер не отвечает', async () => {
    const { result } = run((url, init) =>
      url.startsWith(API) ? refuse(url, init) : ok()(url, init),
    );
    expect(await result).toBe('server_down');
  });

  it('бэкенд молчит дольше таймаута: сервер просыпается', async () => {
    const { result, calls } = run((url, init) =>
      url.startsWith(API) ? hang(url, init) : ok()(url, init),
    );
    await vi.advanceTimersByTimeAsync(1000);
    expect(await result).toBe('server_starting');
    expect(calls).toHaveLength(2); // no-cors-проба уже не нужна
  });

  it('health отвечает 500 с CORS: сервер жив', async () => {
    const { result } = run((url) =>
      url.startsWith(API) ? ok(500)(url, {}) : ok()(url, {}),
    );
    expect(await result).toBe('alive');
  });
});
