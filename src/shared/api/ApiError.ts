import { type ApiErrorCode, isApiErrorCode } from '@/shared/lib/errorCatalog';

interface ApiErrorInit {
  status?: number;
  code?: ApiErrorCode;
  /** Идентификатор запроса: по нему администратор находит запись в логах. */
  requestId?: string;
  /** Секунды (429). */
  retryAfter?: number;
  /** Unix-секунды: конец технического перерыва, срок ограничения. */
  until?: number;
  /** Текст от сервера (причина бана, объявление о перерыве). */
  message?: string;
  /** Уточнение предметной ошибки (`self`, `staff_target`, `confirm_required`…). */
  reason?: string;
  isNetworkError?: boolean;
  isTimeout?: boolean;
}

export class ApiError extends Error {
  readonly status: number | undefined;
  readonly code: ApiErrorCode | undefined;
  readonly requestId: string | undefined;
  readonly retryAfter: number | undefined;
  readonly until: number | undefined;
  readonly serverMessage: string | undefined;
  readonly reason: string | undefined;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;

  constructor(init: ApiErrorInit) {
    super(
      init.status
        ? `API error ${init.status}${init.code ? `: ${init.code}` : ''}`
        : init.isTimeout
          ? 'API timeout'
          : 'Network Error',
    );
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.requestId = init.requestId;
    this.retryAfter = init.retryAfter;
    this.until = init.until;
    this.serverMessage = init.message;
    this.reason = init.reason;
    this.isNetworkError = init.isNetworkError ?? false;
    this.isTimeout = init.isTimeout ?? false;
  }
}

const str = (value: unknown) => (typeof value === 'string' ? value : undefined);
const num = (value: unknown) => (typeof value === 'number' ? value : undefined);

/** Ответ сервера с кодом статуса → `ApiError`. Тело не по формату (HTML прокси,
 * старый бэкенд) даёт ошибку без кода: вид выберет классификация по статусу. */
export function apiErrorFromResponse(
  status: number,
  data: unknown,
  headers?: Record<string, unknown>,
): ApiError {
  const body = (typeof data === 'object' && data ? data : {}) as Record<
    string,
    unknown
  >;
  return new ApiError({
    status,
    code: isApiErrorCode(body.code) ? body.code : undefined,
    requestId: str(body.request_id) ?? str(headers?.['x-request-id']),
    retryAfter: num(body.retry_after),
    until: num(body.until),
    message: str(body.message),
    reason: str(body.reason),
  });
}
