import { useState } from 'react';

import { grantPlan, revokePlan } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import {
  BTN,
  BTN_ACCENT,
  BTN_DANGER,
  INPUT,
} from '@/features/admin/components/ui';
import { useAdminAction } from '@/features/admin/hooks/useAdmin';
import { useLocale } from '@/shared/i18n';

interface Props {
  userId: number;
  canGrant: boolean;
  canRevoke: boolean;
}

/** Выдать или продлить план (источник «admin», аддитивно) и снять его до Free. */
export function UserPlanBlock({ userId, canGrant, canRevoke }: Props) {
  const { t } = useLocale();
  const grant = useAdminAction(grantPlan);
  const revoke = useAdminAction(revokePlan);
  const [plan, setPlan] = useState<'pro' | 'max'>('pro');
  const [days, setDays] = useState(7);
  const [ask, setAsk] = useState(false);
  if (!canGrant && !canRevoke) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-fg font-semibold">{t('adminOps.user.plan')}</h2>
      {canGrant && (
        <div className="flex gap-2">
          <select
            className={INPUT}
            onChange={(e) => setPlan(e.target.value as 'pro' | 'max')}
            value={plan}
          >
            <option value="pro">pro</option>
            <option value="max">max</option>
          </select>
          <input
            className={INPUT}
            inputMode="numeric"
            onChange={(e) => setDays(Number(e.target.value))}
            value={days}
          />
          <button
            className={BTN_ACCENT}
            disabled={grant.isPending || days < 1}
            onClick={() => grant.mutate({ id: userId, plan, days })}
            type="button"
          >
            {t('adminOps.user.grant')}
          </button>
        </div>
      )}
      {grant.isError && (
        <p className="text-sm text-red-500">{t('admin.err.generic')}</p>
      )}
      {canRevoke && (
        <button
          className={`${BTN} ${BTN_DANGER}`}
          onClick={() => setAsk(true)}
          type="button"
        >
          {t('adminOps.user.revoke')}
        </button>
      )}
      <ConfirmSheet
        confirmLabel={t('admin.confirm')}
        error={revoke.error}
        onClose={() => setAsk(false)}
        onConfirm={() =>
          revoke.mutate(userId, { onSuccess: () => setAsk(false) })
        }
        open={ask}
        pending={revoke.isPending}
        text={t('adminOps.user.revokeWarn')}
        title={t('adminOps.user.revoke')}
      />
    </section>
  );
}
