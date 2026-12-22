import { describe, expect, it } from 'vitest';

import {
  adminErrorKey,
  parseLocalDateTime,
  untilFor,
  splitHealthChecks,
} from '@/features/admin/lib';
import { ApiError } from '@/shared/api/ApiError';

describe('untilFor', () => {
  it('считает конец срока и «навсегда»', () => {
    expect(untilFor('1h', 1000)).toBe(4600);
    expect(untilFor('1d', 0)).toBe(86400);
    expect(untilFor('7d', 0)).toBe(604800);
    expect(untilFor('perm', 1000)).toBeNull();
  });
});

describe('parseLocalDateTime', () => {
  it('пустое и неверное значение — null', () => {
    expect(parseLocalDateTime('')).toBeNull();
    expect(parseLocalDateTime('не дата')).toBeNull();
    expect(parseLocalDateTime('2030-01-01T10:00')).toBeGreaterThan(0);
  });
});

describe('adminErrorKey', () => {
  it('выбирает текст по коду и уточнению', () => {
    const err = (code: ApiError['code'], reason?: string) =>
      new ApiError({ status: 409, code, reason });
    expect(adminErrorKey(err('admin_forbidden'))).toBe('admin.err.forbidden');
    expect(adminErrorKey(err('conflict', 'self'))).toBe('admin.err.self');
    expect(adminErrorKey(err('conflict', 'staff_target'))).toBe(
      'admin.err.staffTarget',
    );
    expect(adminErrorKey(err('rate_limited'))).toBe('admin.err.rateLimited');
    expect(adminErrorKey(err('bad_request'))).toBe('admin.err.badRequest');
    expect(adminErrorKey(new Error('x'))).toBe('admin.err.generic');
  });
});

describe('splitHealthChecks', () => {
  it('separates feature states from system checks', () => {
    const { system, features } = splitHealthChecks([
      { name: 'db', status: 'ok' },
      { name: 'feature:linkscan', status: 'warn', info: { state: 'error' } },
      { name: 'feature:ai', status: 'info' },
    ]);
    expect(system).toEqual([{ name: 'db', status: 'ok' }]);
    expect(features).toEqual([
      { name: 'linkscan', state: 'error' },
      { name: 'ai', state: 'no_data' },
    ]);
  });
});
