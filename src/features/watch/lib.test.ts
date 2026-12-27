import { describe, expect, it } from 'vitest';

import { pageOf, timeAgo } from '@/features/watch/lib';

describe('pageOf', () => {
  it('clamps the page after items are removed', () => {
    expect(pageOf([1, 2, 3], 5, 2)).toEqual({ shown: [3], page: 1, pages: 2 });
    expect(pageOf([], 0, 2)).toEqual({ shown: [], page: 0, pages: 1 });
  });
});

describe('timeAgo', () => {
  it('picks the largest fitting unit', () => {
    expect(timeAgo(1000, 'en', 1_300_000)).toBe('5 minutes ago');
    expect(timeAgo(1000, 'en', 8_200_000)).toBe('2 hours ago');
  });
});
