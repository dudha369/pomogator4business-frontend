import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createKeys,
  normalizeRecoveryCode,
  unlockKeys,
} from '@/features/privacy/crypto';
import { isUnlocked, setKeys } from '@/features/privacy/decrypt';
import { apiGet, apiPut } from '@/shared/api/client';
import { getInitDataRaw } from '@/shared/api/request';
import type { Schema } from '@/shared/api/schema';
import { useLocale } from '@/shared/i18n';
import { Section } from '@/shared/ui/Section';

const KEY = ['privacy'] as const;
type State = Schema<'PrivacyOut'>;

export function PrivacySection() {
  const { t } = useLocale();
  const client = useQueryClient();
  const [secret, setSecret] = useState('');
  const [draft, setDraft] = useState<Awaited<
    ReturnType<typeof createKeys>
  > | null>(null);
  const state = useQuery({
    queryKey: KEY,
    queryFn: () => apiGet<State>('/api/privacy'),
  });
  const key = state.data?.key;
  const telegram = !!getInitDataRaw();

  const action = useMutation({
    mutationFn: async (kind: 'create' | 'save' | 'toggle' | 'unlock') => {
      if (kind === 'create') setDraft(await createKeys(secret));
      if (kind === 'save' && draft) {
        await apiPut('/api/privacy', { ...draft.payload, enabled: true });
        setKeys(draft.pair);
        setDraft(null);
      }
      if (kind === 'toggle' && key) {
        await apiPut('/api/privacy', { ...key, enabled: !key.enabled });
      }
      if (kind === 'unlock' && key) {
        const code = normalizeRecoveryCode(secret);
        const open = (wrapped: string, value: string) =>
          unlockKeys(key.public_key, wrapped, value);
        setKeys(
          await open(key.wrapped_private, secret).catch(() =>
            open(key.wrapped_recovery, code),
          ),
        );
      }
      if (kind !== 'toggle') setSecret('');
      await client.invalidateQueries();
    },
  });

  if (!state.data) return null;
  const button = (
    label: string,
    kind: 'create' | 'save' | 'toggle' | 'unlock',
    disabled = false,
  ) => (
    <button
      type="button"
      className="text-accent self-start disabled:opacity-40"
      disabled={disabled || action.isPending}
      onClick={() => action.mutate(kind)}
    >
      {label}
    </button>
  );
  const input = (label: string) => (
    <input
      type="password"
      autoComplete="off"
      aria-label={label}
      placeholder={label}
      value={secret}
      onChange={(e) => setSecret(e.target.value)}
      className="border-line rounded-xl border bg-transparent px-3 py-2"
    />
  );

  return (
    <Section title={t('privacy.title')}>
      <div className="flex flex-col gap-3 p-4 text-sm">
        <p>{t('privacy.about')}</p>
        {!key && !telegram && <p>{t('privacy.telegram')}</p>}
        {!key && telegram && !draft && (
          <>
            {input(t('privacy.password'))}
            {button(t('privacy.create'), 'create', secret.length < 10)}
          </>
        )}
        {draft && (
          <>
            <p>{t('privacy.code')}</p>
            <code className="break-all select-all">{draft.recoveryCode}</code>
            {button(t('privacy.saved'), 'save')}
          </>
        )}
        {key && !isUnlocked() && (
          <>
            {input(t('privacy.secret'))}
            {button(t('privacy.unlock'), 'unlock', !secret)}
          </>
        )}
        {key && isUnlocked() && <p>{t('privacy.unlocked')}</p>}
        {key &&
          telegram &&
          button(t(key.enabled ? 'privacy.off' : 'privacy.on'), 'toggle')}
        {action.isError && <p role="alert">{t('privacy.wrong')}</p>}
      </div>
    </Section>
  );
}
