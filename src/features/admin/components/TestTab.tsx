import { useState } from 'react';

import {
  deleteTestPlan,
  deleteTestSim,
  putTestPlan,
  putTestSim,
  resetTestData,
  resetTestOnboarding,
  sendTestSamples,
} from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import {
  BTN,
  BTN_ACCENT,
  BTN_DANGER,
  CARD,
  ROW,
} from '@/features/admin/components/ui';
import { useTestAction, useTestStatus } from '@/features/admin/hooks/useAdmin';
import { formatDate, tk } from '@/features/admin/lib';
import type { TestSimIn } from '@/features/admin/types';
import { useLocale } from '@/shared/i18n';
import { ERROR_KINDS, type ErrorKind } from '@/shared/lib/errorCatalog';
import { ErrorContent } from '@/shared/ui/loading/ErrorContent';

const PLANS = ['free', 'pro', 'max'] as const;
const HOURS = [1, 6, 24] as const;
const SIM: readonly Pick<TestSimIn, 'service' | 'state'>[] = [
  { service: 'business', state: 'off' },
  { service: 'business', state: 'rights' },
  { service: 'business', state: 'disabled' },
  { service: 'userbot', state: 'off' },
  { service: 'userbot', state: 'problem' },
  { service: 'mirror', state: 'off' },
  { service: 'mirror', state: 'problem' },
];

type Confirm = 'reset' | 'onboarding' | null;

/** Режим тестирования администратора: только над собой, архив и подключения не затрагиваются. */
export function TestTab() {
  const { t } = useLocale();
  const status = useTestStatus();
  const setPlan = useTestAction(putTestPlan);
  const clearPlan = useTestAction(deleteTestPlan);
  const setSim = useTestAction(putTestSim);
  const clearSim = useTestAction(deleteTestSim);
  const onboarding = useTestAction(resetTestOnboarding);
  const reset = useTestAction(resetTestData);
  const samples = useTestAction(sendTestSamples);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [hours, setHours] = useState<(typeof HOURS)[number]>(1);
  const [preview, setPreview] = useState<ErrorKind | null>(null);

  if (!status.data) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }
  const { plan, plan_until: planUntil, sim, reset: counts } = status.data;
  const close = () => setConfirm(null);

  return (
    <>
      <p className="text-hint mb-4 text-sm">{t('admin.test.hint')}</p>

      <h2 className="section__title">{t('admin.test.plan')}</h2>
      <div className={`${CARD} mb-4`}>
        <div className={ROW}>
          <span className="text-hint">{t('admin.test.planNow')}</span>
          <span className="text-fg font-medium">
            {plan
              ? t('admin.test.planOn', { plan, until: formatDate(planUntil) })
              : t('admin.test.planReal')}
          </span>
        </div>
        <div className="flex flex-col gap-3 p-4">
          <div className="flex gap-2">
            {HOURS.map((h) => (
              <button
                className={h === hours ? BTN_ACCENT : BTN}
                key={h}
                onClick={() => setHours(h)}
                type="button"
              >
                {t('admin.test.hours', { n: h })}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {PLANS.map((name) => (
              <button
                className={name === plan ? BTN_ACCENT : BTN}
                disabled={setPlan.isPending}
                key={name}
                onClick={() => setPlan.mutate({ plan: name, hours })}
                type="button"
              >
                {name}
              </button>
            ))}
            {plan && (
              <button
                className={BTN}
                disabled={clearPlan.isPending}
                onClick={() => clearPlan.mutate(undefined)}
                type="button"
              >
                {t('admin.test.planOff')}
              </button>
            )}
          </div>
        </div>
      </div>

      <h2 className="section__title">{t('admin.test.sim')}</h2>
      <div className={`${CARD} mb-4`}>
        <p className="text-hint p-4 text-sm">{t('admin.test.simHint')}</p>
        <div className="flex flex-wrap gap-2 px-4 pb-4">
          {SIM.map(({ service, state }) => (
            <button
              className={sim[service] === state ? BTN_ACCENT : BTN}
              disabled={setSim.isPending}
              key={`${service}.${state}`}
              onClick={() =>
                setSim.mutate({
                  service,
                  state: sim[service] === state ? 'ok' : state,
                })
              }
              type="button"
            >
              {t(tk(`admin.test.sim.${service}.${state}`))}
            </button>
          ))}
          {Object.keys(sim).length > 0 && (
            <button
              className={BTN}
              disabled={clearSim.isPending}
              onClick={() => clearSim.mutate(undefined)}
              type="button"
            >
              {t('admin.test.simOff')}
            </button>
          )}
        </div>
      </div>

      <h2 className="section__title">{t('admin.test.errors')}</h2>
      <div className={`${CARD} mb-4`}>
        <div className="flex flex-wrap gap-2 p-4">
          {ERROR_KINDS.map((kind) => (
            <button
              className={kind === preview ? BTN_ACCENT : BTN}
              key={kind}
              onClick={() => setPreview(kind === preview ? null : kind)}
              type="button"
            >
              {kind}
            </button>
          ))}
        </div>
        {preview && (
          <div className="p-4">
            <ErrorContent compact info={{ kind: preview }} kind={preview} />
          </div>
        )}
      </div>

      <h2 className="section__title">{t('admin.test.tools')}</h2>
      <div className="mb-4 flex flex-col gap-2">
        <button
          className={BTN}
          disabled={samples.isPending}
          onClick={() => samples.mutate(undefined)}
          type="button"
        >
          🔔 {t('admin.test.notify')}
          {samples.data
            ? ` · ${t('admin.test.notifySent', { sent: samples.data.sent })}`
            : ''}
        </button>
        <button
          className={BTN}
          onClick={() => setConfirm('onboarding')}
          type="button"
        >
          🔁 {t('admin.test.onboarding')}
        </button>
        <button
          className={BTN_DANGER}
          onClick={() => setConfirm('reset')}
          type="button"
        >
          🧹 {t('admin.test.reset')}
        </button>
      </div>

      <ConfirmSheet
        error={reset.error ?? onboarding.error}
        onClose={close}
        onConfirm={() =>
          (confirm === 'reset' ? reset : onboarding).mutate(undefined, {
            onSuccess: close,
          })
        }
        open={confirm !== null}
        pending={reset.isPending || onboarding.isPending}
        text={
          confirm === 'reset'
            ? t('admin.test.resetText', { ...counts })
            : t('admin.test.onboardingText')
        }
        title={t(
          confirm === 'reset' ? 'admin.test.reset' : 'admin.test.onboarding',
        )}
      />
    </>
  );
}
