import { describe, expect, it } from 'vitest';
import { pendingSteps } from '@/features/onboarding/steps';

const base = {
  connected: true,
  timezone: null,
  offsetMinutes: 0,
  deviceOffsetMinutes: 180,
  timezoneDismissed: false,
};

describe('pendingSteps', () => {
  it('lists what is missing', () => {
    expect(pendingSteps({ ...base, connected: false })).toEqual([
      'bot',
      'timezone',
    ]);
  });

  it('is empty once configured or dismissed', () => {
    expect(pendingSteps({ ...base, timezone: 'Europe/Kyiv' })).toEqual([]);
    expect(pendingSteps({ ...base, offsetMinutes: 180 })).toEqual([]);
    expect(pendingSteps({ ...base, timezoneDismissed: true })).toEqual([]);
  });
});
