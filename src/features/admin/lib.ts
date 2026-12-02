import { ApiError } from '@/shared/api/ApiError';
import type { TranslationKey } from '@/shared/i18n';
import type { BanDuration } from '@/features/admin/types';

const SECONDS: Record<Exclude<BanDuration, 'perm'>, number> = {
  '1h': 3600,
  '1d': 86400,
  '7d': 7 * 86400,
};

/** Срок бана → unix-секунды конца (`null` — навсегда). */
export function untilFor(duration: BanDuration, nowSeconds: number) {
  return duration === 'perm' ? null : nowSeconds + SECONDS[duration];
}

/** Значение `<input type="datetime-local">` → unix-секунды (`null`, если пусто или неверно). */
export function parseLocalDateTime(value: string): number | null {
  if (!value) return null;
  const ms = new Date(value).getTime();
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : null;
}

/** Текст ошибки админского действия по коду и уточнению сервера. */
export function adminErrorKey(error: unknown): TranslationKey {
  if (!(error instanceof ApiError)) return 'admin.err.generic';
  switch (error.code) {
    case 'admin_forbidden':
      return 'admin.err.forbidden';
    case 'rate_limited':
      return 'admin.err.rateLimited';
    case 'not_found':
      return 'admin.err.notFound';
    case 'conflict':
      return error.reason === 'self'
        ? 'admin.err.self'
        : error.reason === 'staff_target'
          ? 'admin.err.staffTarget'
          : 'admin.err.generic';
    case 'bad_request':
      return 'admin.err.badRequest';
    default:
      return 'admin.err.generic';
  }
}

export const formatDate = (seconds: number | null | undefined) =>
  seconds ? new Date(seconds * 1000).toLocaleString() : '—';

/** Ключ перевода, собранный из данных (`admin.mode.${mode}`): набор значений закрыт схемой API. */
export const tk = (key: string) => key as TranslationKey;
