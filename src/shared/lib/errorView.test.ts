import { describe, expect, it } from 'vitest';
import {
  ALIVE_RETRY_DELAY,
  AUTO_RETRY_DELAYS,
  autoRetryDelay,
  MAX_AUTO_RETRIES,
  resolveKind,
} from '@/shared/lib/errorView';

describe('resolveKind', () => {
  it('пока диагностика идёт, вида нет (никакого «проверьте интернет» наугад)', () => {
    expect(resolveKind('unreachable', null, 'active')).toBeNull();
  });

  it('итог диагностики превращается в вид', () => {
    expect(resolveKind('unreachable', 'offline', 'off')).toBe('offline');
    expect(resolveKind('unreachable', 'server_down', 'off')).toBe(
      'server_down',
    );
    expect(resolveKind('unreachable', 'server_starting', 'active')).toBe(
      'server_starting',
    );
  });

  it('сервер ответил диагностике: тихий автоповтор, потом неожиданная ошибка', () => {
    expect(resolveKind('unreachable', 'alive', 'active')).toBeNull();
    expect(resolveKind('unreachable', 'alive', 'exhausted')).toBe('unexpected');
    expect(resolveKind('unreachable', 'alive', 'off')).toBe('unexpected');
  });

  it('попытки закончились: «запускается» становится «не отвечает»', () => {
    expect(resolveKind('unreachable', 'server_starting', 'exhausted')).toBe(
      'server_down',
    );
    expect(resolveKind('server_starting', null, 'exhausted')).toBe(
      'server_down',
    );
  });

  it('502/503/504 без автоповтора на странице остаются «запускается»', () => {
    expect(resolveKind('server_starting', null, 'off')).toBe('server_starting');
  });

  it('готовый вид из кода не меняется', () => {
    expect(resolveKind('maintenance', null, 'exhausted')).toBe('maintenance');
    expect(resolveKind('not_allowed', null, 'active')).toBe('not_allowed');
  });
});

describe('autoRetryDelay', () => {
  it('паузы нарастают: 3, 6, 12 секунд', () => {
    expect(AUTO_RETRY_DELAYS).toEqual([3000, 6000, 12000]);
    for (let attempt = 0; attempt < MAX_AUTO_RETRIES; attempt++) {
      expect(autoRetryDelay('server_starting', null, attempt)).toBe(
        AUTO_RETRY_DELAYS[attempt],
      );
    }
  });

  it('после трёх попыток автоповтора нет', () => {
    expect(
      autoRetryDelay('server_starting', null, MAX_AUTO_RETRIES),
    ).toBeNull();
    expect(
      autoRetryDelay('unreachable', 'server_starting', MAX_AUTO_RETRIES),
    ).toBeNull();
  });

  it('сервер жив: повтор почти сразу', () => {
    expect(autoRetryDelay('unreachable', 'alive', 0)).toBe(ALIVE_RETRY_DELAY);
  });

  it('нет интернета, сервер лежит, готовые виды: не повторяем сами', () => {
    expect(autoRetryDelay('unreachable', 'offline', 0)).toBeNull();
    expect(autoRetryDelay('unreachable', 'server_down', 0)).toBeNull();
    expect(autoRetryDelay('unreachable', null, 0)).toBeNull();
    expect(autoRetryDelay('maintenance', null, 0)).toBeNull();
  });
});
