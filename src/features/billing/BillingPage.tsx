import { useState } from 'react';

import { usePlan } from '@/features/archive/hooks/useArchive';
import {
  useBilling,
  useBuy,
  useCancelSubscription,
  usePromo,
} from '@/features/billing/hooks/useBilling';
import type { PaidPlan, Period } from '@/features/billing/types';
import type { TranslateKey } from '@/shared/i18n/dictionaries';
import { useLocale } from '@/shared/i18n';
import { Section } from '@/shared/ui/Section';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

const CARD = 'border-line bg-card rounded-2xl border px-4 py-3';
const BUTTON =
  'bg-accent text-accent-fg rounded-xl px-3 py-2 text-sm font-medium active:opacity-70 disabled:opacity-50';
const PLANS: readonly PaidPlan[] = ['pro', 'max'];
const PLAN_KEYS: Record<string, TranslateKey> = {
  free: 'billing.plan.free',
  pro: 'billing.plan.pro',
  max: 'billing.plan.max',
  admin: 'billing.plan.admin',
};
const PERIOD_KEYS: Record<Period, TranslateKey> = {
  day: 'billing.period.day',
  week: 'billing.period.week',
  month: 'billing.period.month',
};

export function BillingPage() {
  const { t } = useLocale();
  const billing = useBilling();
  const plan = usePlan();
  const buy = useBuy();
  const promo = usePromo();
  const cancel = useCancelSubscription();
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  if (billing.isPending || plan.isPending) {
    return <div className="page__status">{t('billing.loading')}</div>;
  }
  if (billing.isError) {
    return (
      <ErrorState
        error={billing.error}
        onRetry={() => void billing.refetch()}
      />
    );
  }

  const { offers, has_subscription: hasSub, referral } = billing.data;
  const current = plan.data;
  const planKey = PLAN_KEYS[current?.plan ?? 'free'] ?? PLAN_KEYS.free;
  const until = current?.expires_at
    ? t('billing.until', {
        date: new Date(current.expires_at * 1000).toLocaleDateString(),
      })
    : t('billing.noExpiry');

  function copyLink() {
    void navigator.clipboard
      ?.writeText(referral.link)
      .then(() => setCopied(true));
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{t('billing.title')}</h1>
      </header>

      <div className={`${CARD} mb-4`}>
        <div className="text-fg-muted text-sm">{t('billing.current')}</div>
        <div className="text-fg text-lg font-semibold">
          {t(planKey)}
          {current?.plan !== 'free' && (
            <span className="text-fg-muted ml-2 text-sm font-normal">
              {until}
            </span>
          )}
        </div>
        {current?.test && (
          <p className="section__hint mt-2">{t('billing.test')}</p>
        )}
      </div>

      <Section title={t('billing.buy')}>
        <p className="section__hint mb-3">{t('billing.buyHint')}</p>
        {PLANS.map((p) => (
          <div key={p} className={`${CARD} mb-3`}>
            <div className="text-fg mb-2 font-semibold">{t(PLAN_KEYS[p])}</div>
            <div className="flex flex-col gap-2">
              {offers
                .filter((o) => o.plan === p)
                .map((o) => (
                  <button
                    key={o.period}
                    type="button"
                    className={`${BUTTON} flex items-center justify-between`}
                    disabled={buy.isPending}
                    onClick={() =>
                      buy.mutate({ plan: o.plan, period: o.period })
                    }
                  >
                    <span>{t(PERIOD_KEYS[o.period])}</span>
                    <span>{t('billing.stars', { n: o.stars })}</span>
                  </button>
                ))}
            </div>
          </div>
        ))}
        {buy.isError && (
          <p className="section__hint text-danger">{t('billing.buyError')}</p>
        )}
        {hasSub && (
          <button
            type="button"
            className="text-danger mt-1 text-sm underline"
            disabled={cancel.isPending}
            onClick={() => {
              if (window.confirm(t('billing.cancelConfirm'))) cancel.mutate();
            }}
          >
            {t('billing.cancel')}
          </button>
        )}
        {cancel.isSuccess && (
          <p className="section__hint">{t('billing.cancelDone')}</p>
        )}
        {cancel.isError && (
          <p className="section__hint text-danger">
            {t('billing.cancelError')}
          </p>
        )}
      </Section>

      <Section title={t('billing.promo')}>
        <div className="flex gap-2">
          <input
            className="border-line bg-card text-fg min-w-0 flex-1 rounded-xl border px-3 py-2"
            value={code}
            placeholder={t('billing.promoPlaceholder')}
            onChange={(e) => setCode(e.target.value)}
          />
          <button
            type="button"
            className={BUTTON}
            disabled={!code.trim() || promo.isPending}
            onClick={() => promo.mutate(code, { onSuccess: () => setCode('') })}
          >
            {t('billing.promoApply')}
          </button>
        </div>
        {promo.data && (
          <p className="section__hint mt-2">{promo.data.message}</p>
        )}
      </Section>

      <Section title={t('billing.referrals')}>
        <p className="section__hint mb-3">
          {t('billing.referralsHint', { days: referral.reward_days })}
        </p>
        <div className={`${CARD} mb-2 break-all`}>
          <div className="text-fg-muted mb-1 text-sm">
            {t('billing.referralLink')}
          </div>
          <div className="text-fg text-sm">{referral.link}</div>
          <button type="button" className={`${BUTTON} mt-2`} onClick={copyLink}>
            {copied ? t('billing.copied') : t('billing.copy')}
          </button>
        </div>
        <div className="text-fg-muted text-sm">
          <div>{t('billing.invited', { n: referral.invited })}</div>
          <div>{t('billing.activated', { n: referral.activated })}</div>
          <div>{t('billing.rewarded', { n: referral.rewarded })}</div>
        </div>
      </Section>
    </div>
  );
}
