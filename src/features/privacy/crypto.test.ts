import { describe, expect, it } from 'vitest';
import {
  createKeys,
  normalizeRecoveryCode,
  unlockKeys,
} from '@/features/privacy/crypto';

describe('privacy keys', () => {
  it('unlocks with the password or the recovery code', async () => {
    const { pair, payload, recoveryCode } = await createKeys('long password');
    for (const [wrapped, secret] of [
      [payload.wrapped_private, 'long password'],
      [payload.wrapped_recovery, normalizeRecoveryCode(recoveryCode)],
    ]) {
      const opened = await unlockKeys(payload.public_key, wrapped, secret);
      expect(opened.privateKey).toEqual(pair.privateKey);
    }
    await expect(
      unlockKeys(payload.public_key, payload.wrapped_private, 'wrong'),
    ).rejects.toThrow();
  }, 30_000);
});
