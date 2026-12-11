import type { Schema } from '@/shared/api/schema';

export type ApiErrorCode = Schema<'ApiErrorCode'>;

/** Что видит пользователь. `unreachable` сюда не входит: это «ответа нет», вид
 * определяет диагностика сети (`diagnoseNetwork`). */
export type ErrorKind =
  | 'offline'
  | 'server_down'
  | 'server_starting'
  | 'maintenance'
  | 'rate_limited'
  | 'session_expired'
  | 'not_allowed'
  | 'banned'
  | 'frozen'
  | 'consent'
  | 'feature_disabled'
  | 'limit_reached'
  | 'not_found'
  | 'outdated'
  | 'unexpected'
  | 'no_telegram';

/** Все виды экранов (для проверок и тестов; `Record` не даст забыть новый вид). */
export const ERROR_KINDS = Object.keys({
  offline: true,
  server_down: true,
  server_starting: true,
  maintenance: true,
  rate_limited: true,
  session_expired: true,
  not_allowed: true,
  banned: true,
  frozen: true,
  consent: true,
  feature_disabled: true,
  limit_reached: true,
  not_found: true,
  outdated: true,
  unexpected: true,
  no_telegram: true,
} satisfies Record<ErrorKind, true>) as ErrorKind[];

/**
 * Код бэкенда → экран. `null` — экрана нет: предметную ошибку показывает сам
 * вызывающий экран (форма зеркала, вход юзербота). Забыть новый код нельзя:
 * после `npm run gen:types` `tsc` упадёт на этой таблице.
 */
export const ERROR_KIND_BY_CODE: Record<ApiErrorCode, ErrorKind | null> = {
  maintenance: 'maintenance',
  session_expired: 'session_expired',
  not_allowed: 'not_allowed',
  banned: 'banned',
  frozen: 'frozen',
  terms_required: 'consent',
  feature_disabled: 'feature_disabled',
  limit_reached: 'limit_reached',
  rate_limited: 'rate_limited',
  not_found: 'not_found',
  bad_request: 'unexpected',
  conflict: 'unexpected',
  validation_error: 'unexpected',
  upstream_error: 'unexpected',
  internal_error: 'unexpected',
  start_failed: null,
  invalid_format: null,
  connection_failed: null,
  consent_required: null,
  not_waiting_password: null,
  userbot_unavailable: null,
  admin_forbidden: null,
};

/** Ответ без кода (старый бэкенд, прокси хостинга): вид по статусу. */
export const ERROR_KIND_BY_STATUS: Partial<Record<number, ErrorKind>> = {
  401: 'session_expired',
  403: 'not_allowed',
  404: 'not_found',
  429: 'rate_limited',
  502: 'server_starting',
  503: 'server_starting',
  504: 'server_starting',
};

/** Коды, после которых приложение закрывается целиком, а не одна страница. */
export const GLOBAL_BLOCK_CODES: ReadonlySet<ApiErrorCode> = new Set([
  'maintenance',
  'session_expired',
  'not_allowed',
  'banned',
  'terms_required',
]);

export function isApiErrorCode(value: unknown): value is ApiErrorCode {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(ERROR_KIND_BY_CODE, value)
  );
}
