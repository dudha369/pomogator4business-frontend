import { useState } from 'react';

import { putFeature } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { BTN, BTN_ACCENT, CARD, INPUT } from '@/features/admin/components/ui';
import { useAdminAction, useOverview } from '@/features/admin/hooks/useAdmin';
import { FEATURE_NAMES, type FeatureName } from '@/features/admin/types';
import { tk } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';

type Mode = 'on' | 'off' | 'list';

export function FeaturesTab() {
  const { t } = useLocale();
  const overview = useOverview();
  const action = useAdminAction(putFeature);
  const [pick, setPick] = useState<{ name: FeatureName; mode: Mode } | null>(
    null,
  );
  const [reason, setReason] = useState('');

  if (!overview.data) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }
  const state = new Map(overview.data.features.map((f) => [f.name, f]));

  function apply() {
    if (!pick) return;
    action.mutate(
      { ...pick, reason: reason.trim() || null },
      {
        onSuccess: () => {
          setPick(null);
          setReason('');
        },
      },
    );
  }

  return (
    <>
      <div className={CARD}>
        {FEATURE_NAMES.map((name) => {
          const f = state.get(name);
          const mode = (f?.mode ?? 'on') as Mode;
          return (
            <div className="flex flex-col gap-2 px-4 py-3" key={name}>
              <div className="flex items-center justify-between">
                <span className="text-fg font-medium">
                  {t(tk(`admin.feat.${name}`))}
                </span>
                <span className="text-hint text-sm">
                  {t(tk(`admin.feat.${mode}`))}
                </span>
              </div>
              {f?.reason && <p className="text-hint text-xs">{f.reason}</p>}
              <div className="flex flex-wrap gap-2">
                {(['on', 'list', 'off'] as const).map((m) => (
                  <button
                    className={m === mode ? BTN_ACCENT : BTN}
                    key={m}
                    onClick={() => {
                      if (m === mode) return;
                      setPick({ name, mode: m });
                      setReason('');
                    }}
                    type="button"
                  >
                    {t(tk(`admin.feat.${m}`))}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <ConfirmSheet
        error={action.error}
        onClose={() => setPick(null)}
        onConfirm={apply}
        open={pick != null}
        pending={action.isPending || (pick?.mode !== 'on' && !reason.trim())}
        text={
          pick
            ? t('admin.feat.confirm', {
                name: t(tk(`admin.feat.${pick.name}`)),
              })
            : ''
        }
        title={pick ? t(tk(`admin.feat.${pick.name}`)) : ''}
      >
        {pick && pick.mode !== 'on' && (
          <input
            className={INPUT}
            maxLength={500}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t('admin.feat.reason')}
            value={reason}
          />
        )}
      </ConfirmSheet>
    </>
  );
}
