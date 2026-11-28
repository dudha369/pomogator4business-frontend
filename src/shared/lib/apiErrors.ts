import { ApiError } from '@/shared/api/ApiError';
import {
  ERROR_KIND_BY_CODE,
  ERROR_KIND_BY_STATUS,
  type ApiErrorCode,
  type ErrorKind,
} from '@/shared/lib/errorCatalog';

/** Разобранная ошибка. `unreachable` — ответа не было: что именно случилось
 * (нет интернета, сервер лежит, сервер просыпается), решает `diagnoseNetwork`. */
export interface ErrorInfo {
  kind: ErrorKind | 'unreachable';
  code?: ApiErrorCode;
  status?: number;
  requestId?: string;
  retryAfter?: number;
  until?: number;
  message?: string;
}

const CHUNK_ERROR =
  /dynamically imported module|Importing a module script failed|Loading chunk|error loading dynamically/i;
const FETCH_ERROR = /Failed to fetch|Network Error|Load failed/i;

export function classifyError(error: unknown): ErrorInfo {
  if (error instanceof ApiError) {
    const details = {
      code: error.code,
      status: error.status,
      requestId: error.requestId,
      retryAfter: error.retryAfter,
      until: error.until,
      message: error.serverMessage,
    };
    if (error.code) {
      return {
        ...details,
        kind: ERROR_KIND_BY_CODE[error.code] ?? 'unexpected',
      };
    }
    if (error.status) {
      return {
        ...details,
        kind: ERROR_KIND_BY_STATUS[error.status] ?? 'unexpected',
      };
    }
    return { kind: 'unreachable' };
  }

  const message = error instanceof Error ? error.message : '';
  // чанк не загрузился: после выкладки старый index.html ссылается на удалённые файлы
  if (CHUNK_ERROR.test(message)) return { kind: 'outdated' };
  if (FETCH_ERROR.test(message)) return { kind: 'unreachable' };
  return { kind: 'unexpected' };
}
