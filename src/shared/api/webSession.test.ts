import { afterEach, describe, expect, it, vi } from 'vitest';
import { getWebToken, setWebToken } from '@/shared/api/webSession';

describe('webSession', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('stores and removes the token', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    });
    setWebToken('abc');
    expect(getWebToken()).toBe('abc');
    setWebToken(null);
    expect(getWebToken()).toBeNull();
  });

  it('survives unavailable storage', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(() => setWebToken('abc')).not.toThrow();
    expect(getWebToken()).toBeNull();
  });
});
