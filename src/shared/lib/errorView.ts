import type { Diagnosis } from '@/shared/lib/diagnoseNetwork';
import type { ErrorInfo } from '@/shared/lib/apiErrors';
import type { ErrorKind } from '@/shared/lib/errorCatalog';

/** Сколько раз сами повторяем запрос, пока сервер просыпается. */
export const MAX_AUTO_RETRIES = 3;
/** Паузы перед автоповтором, мс (нарастающие). */
export const AUTO_RETRY_DELAYS = [3000, 6000, 12000] as const;
/** Сервер ответил на диагностику, значит сбой был разовым: повторяем почти сразу. */
export const ALIVE_RETRY_DELAY = 500;

/** `off` — автоповтора нет (ошибка внутри страницы); `active` — повторяем сами;
 * `exhausted` — попытки закончились. */
export type AutoMode = 'off' | 'active' | 'exhausted';

/**
 * Итоговый вид экрана. `null` — диагностика ещё идёт (или тихий автоповтор после
 * разового сбоя): показываем индикатор, а не «проверьте интернет» наугад.
 * Когда автоповторы закончились, «сервер запускается» превращается в «сервер не
 * отвечает», а разовый сбой при живом сервере — в «неожиданную ошибку».
 */
export function resolveKind(
  base: ErrorInfo['kind'],
  diagnosis: Diagnosis | null,
  auto: AutoMode,
): ErrorKind | null {
  const exhausted = auto === 'exhausted';
  if (base === 'server_starting') return exhausted ? 'server_down' : base;
  if (base !== 'unreachable') return base;
  switch (diagnosis) {
    case null:
      return null;
    case 'offline':
      return 'offline';
    case 'server_down':
      return 'server_down';
    case 'server_starting':
      return exhausted ? 'server_down' : 'server_starting';
    case 'alive':
      return auto === 'active' ? null : 'unexpected';
  }
}

/** Нужен ли автоповтор и через сколько мс (`null` — не нужен). */
export function autoRetryDelay(
  base: ErrorInfo['kind'],
  diagnosis: Diagnosis | null,
  attempt: number,
): number | null {
  if (attempt >= MAX_AUTO_RETRIES) return null;
  if (base === 'server_starting' || diagnosis === 'server_starting') {
    return AUTO_RETRY_DELAYS[attempt] ?? null;
  }
  if (base === 'unreachable' && diagnosis === 'alive') return ALIVE_RETRY_DELAY;
  return null;
}
