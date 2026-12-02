import { describe, expect, it } from 'vitest';
import { ApiError, apiErrorFromResponse } from '@/shared/api/ApiError';
import { classifyError } from '@/shared/lib/apiErrors';
import {
  ERROR_KIND_BY_CODE,
  ERROR_KINDS,
  type ApiErrorCode,
} from '@/shared/lib/errorCatalog';
import { TRANSLATIONS } from '@/shared/i18n/dictionaries';
import type { LocaleCode } from '@/shared/i18n/types';

const LOCALES: LocaleCode[] = ['ru', 'en', 'uk'];

const codes = Object.keys(ERROR_KIND_BY_CODE) as ApiErrorCode[];

describe('таблица кодов бэкенда', () => {
  it.each(codes)('код %s приводит к виду из таблицы', (code) => {
    const info = classifyError(new ApiError({ status: 400, code }));
    expect(info.kind).toBe(ERROR_KIND_BY_CODE[code] ?? 'unexpected');
    expect(info.code).toBe(code);
  });

  it('предметные коды не открывают общий экран ошибки сами', () => {
    for (const code of [
      'start_failed',
      'invalid_format',
      'connection_failed',
      'consent_required',
      'not_waiting_password',
      'userbot_unavailable',
      'admin_forbidden',
    ] as const) {
      expect(ERROR_KIND_BY_CODE[code]).toBeNull();
    }
  });
});

describe('тексты экранов', () => {
  const fields = ['title', 'reason', 'todo1', 'todo2'] as const;
  for (const locale of LOCALES) {
    it.each(ERROR_KINDS)(`${locale}: у вида %s есть все тексты`, (kind) => {
      const dict: Record<string, string> = TRANSLATIONS[locale];
      for (const field of fields) {
        expect(
          dict[`errors.${kind}.${field}`],
          `${kind}.${field}`,
        ).toBeTruthy();
      }
    });
  }
});

describe('classifyError', () => {
  it('ответа не было: диагностика решит, что случилось', () => {
    expect(classifyError(new ApiError({ isNetworkError: true })).kind).toBe(
      'unreachable',
    );
    expect(
      classifyError(new ApiError({ isNetworkError: true, isTimeout: true }))
        .kind,
    ).toBe('unreachable');
    expect(classifyError(new TypeError('Failed to fetch')).kind).toBe(
      'unreachable',
    );
  });

  it('ответ без кода: вид по статусу', () => {
    const kind = (status: number) =>
      classifyError(new ApiError({ status })).kind;
    expect(kind(401)).toBe('session_expired');
    expect(kind(403)).toBe('not_allowed');
    expect(kind(404)).toBe('not_found');
    expect(kind(429)).toBe('rate_limited');
    expect(kind(502)).toBe('server_starting');
    expect(kind(503)).toBe('server_starting');
    expect(kind(504)).toBe('server_starting');
    expect(kind(500)).toBe('unexpected');
  });

  it('503 с кодом maintenance — перерыв, а не «сервер запускается»', () => {
    const error = apiErrorFromResponse(503, {
      code: 'maintenance',
      until: 1_800_000_000,
      message: 'Обновляем базу',
    });
    const info = classifyError(error);
    expect(info.kind).toBe('maintenance');
    expect(info.until).toBe(1_800_000_000);
    expect(info.message).toBe('Обновляем базу');
  });

  it('чанк не загрузился после выкладки: приложение устарело', () => {
    expect(
      classifyError(
        new TypeError('Failed to fetch dynamically imported module: /a.js'),
      ).kind,
    ).toBe('outdated');
  });

  it('прочее — неожиданная ошибка', () => {
    expect(classifyError(new Error('boom')).kind).toBe('unexpected');
    expect(classifyError(undefined).kind).toBe('unexpected');
  });
});

describe('apiErrorFromResponse', () => {
  it('берёт request_id и retry_after из тела', () => {
    const error = apiErrorFromResponse(429, {
      code: 'rate_limited',
      request_id: 'abc123',
      retry_after: 42,
    });
    expect(error.code).toBe('rate_limited');
    expect(error.requestId).toBe('abc123');
    expect(error.retryAfter).toBe(42);
  });

  it('request_id из заголовка, если в теле нет (HTML прокси, 500 без тела)', () => {
    const error = apiErrorFromResponse(500, '<html>', {
      'x-request-id': 'h-1',
    });
    expect(error.requestId).toBe('h-1');
    expect(error.code).toBeUndefined();
  });

  it('неизвестный код не принимается', () => {
    expect(apiErrorFromResponse(400, { code: 'no_such' }).code).toBeUndefined();
    expect(
      apiErrorFromResponse(400, { code: 'constructor' }).code,
    ).toBeUndefined();
  });
});
