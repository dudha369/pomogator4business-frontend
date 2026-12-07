import { describe, expect, it } from 'vitest';

import { type Cell, DEFAULT_CELL, matrixChanges } from '@/features/admin/lib';
import type { Matrix } from '@/features/admin/types';

const matrix = {
  plans: ['free', 'pro', 'max'],
  features: [{ name: 'story', group: 'media', function: false }],
  rules: [],
  limits: [
    {
      plan: 'free',
      metric: 'mirrors',
      kind: 'value',
      value: 1,
      base: 1,
      custom: false,
    },
  ],
  preset: { limits: [], features: [] },
} as unknown as Matrix;

const none = new Map<string, Cell>();
const noLimits = new Map<string, number | null>([['free:mirrors', 1]]);

describe('matrixChanges', () => {
  it('ничего не шлёт, пока черновик не тронут', () => {
    const r = matrixChanges(matrix, none, none, noLimits, new Set());
    expect(r).toEqual({ features: [], limits: [] });
  });

  it('закрытая ячейка уходит правилом, вернувшаяся к умолчанию — clear', () => {
    const closed = new Map([
      ['free:story', { ...DEFAULT_CELL, enabled: false }],
    ]);
    expect(
      matrixChanges(matrix, none, closed, noLimits, new Set()).features,
    ).toEqual([
      {
        plan: 'free',
        feature: 'story',
        enabled: false,
        quota: null,
        period: 'day',
      },
    ]);
    const server = closed;
    const back = new Map([['free:story', DEFAULT_CELL]]);
    expect(
      matrixChanges(matrix, server, back, noLimits, new Set()).features,
    ).toEqual([{ plan: 'free', feature: 'story', clear: true }]);
  });

  it('квота без изменения умолчаний уходит как правило', () => {
    const quota = new Map([
      ['pro:story', { enabled: true, quota: 30, period: 'month' as const }],
    ]);
    expect(
      matrixChanges(matrix, none, quota, noLimits, new Set()).features,
    ).toEqual([
      {
        plan: 'pro',
        feature: 'story',
        enabled: true,
        quota: 30,
        period: 'month',
      },
    ]);
  });

  it('лимит: новое значение, снятие лимита (null) и сброс на env', () => {
    const l = (v: number | null) =>
      new Map<string, number | null>([['free:mirrors', v]]);
    expect(matrixChanges(matrix, none, none, l(5), new Set()).limits).toEqual([
      { plan: 'free', metric: 'mirrors', value: 5 },
    ]);
    expect(
      matrixChanges(matrix, none, none, l(null), new Set()).limits,
    ).toEqual([{ plan: 'free', metric: 'mirrors', value: null }]);
    expect(
      matrixChanges(matrix, none, none, l(1), new Set(['free:mirrors'])).limits,
    ).toEqual([{ plan: 'free', metric: 'mirrors', clear: true }]);
  });
});
