import { useState } from 'react';

import {
  cancelReferrals,
  createPromo,
  disablePromo,
} from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import {
  BTN,
  BTN_ACCENT,
  BTN_DANGER,
  CARD,
  INPUT,
  ROW,
} from '@/features/admin/components/ui';
import {
  useAdminAction,
  usePromo,
  useReferrals,
} from '@/features/admin/hooks/useAdmin';
import { formatDate } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';

/** Промокоды (создать, погасить) и рефералы (топ приглашающих, закрыть награды). */
export function PromoTab({ canEdit }: { canEdit: boolean }) {
  const { t } = useLocale();
  const promo = usePromo();
  const refs = useReferrals();
  const create = useAdminAction(createPromo);
  const disable = useAdminAction(disablePromo);
  const cancel = useAdminAction(cancelReferrals);
  const [form, setForm] = useState({
    code: '',
    plan: 'pro',
    days: 7,
    uses: 10,
    valid: '',
  });
  const [cancelId, setCancelId] = useState<number | null>(null);

  function submit() {
    create.mutate(
      {
        code: form.code.trim().toUpperCase(),
        plan: form.plan as 'pro' | 'max',
        days: form.days,
        uses: form.uses,
        valid_days: form.valid ? Number(form.valid) : null,
      },
      { onSuccess: () => setForm({ ...form, code: '' }) },
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {canEdit && (
        <div className="flex flex-col gap-2">
          <input
            className={INPUT}
            maxLength={32}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder={t('adminOps.promo.code')}
            value={form.code}
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              className={INPUT}
              onChange={(e) => setForm({ ...form, plan: e.target.value })}
              value={form.plan}
            >
              <option value="pro">pro</option>
              <option value="max">max</option>
            </select>
            <input
              className={INPUT}
              inputMode="numeric"
              onChange={(e) =>
                setForm({ ...form, days: Number(e.target.value) })
              }
              placeholder={t('adminOps.promo.days')}
              value={form.days}
            />
            <input
              className={INPUT}
              inputMode="numeric"
              onChange={(e) =>
                setForm({ ...form, uses: Number(e.target.value) })
              }
              placeholder={t('adminOps.promo.uses')}
              value={form.uses}
            />
            <input
              className={INPUT}
              inputMode="numeric"
              onChange={(e) => setForm({ ...form, valid: e.target.value })}
              placeholder={t('adminOps.promo.valid')}
              value={form.valid}
            />
          </div>
          <button
            className={BTN_ACCENT}
            disabled={create.isPending || form.code.trim().length < 3}
            onClick={submit}
            type="button"
          >
            {t('adminOps.promo.create')}
          </button>
          {create.isError && (
            <p className="text-sm text-red-500">{t('admin.err.generic')}</p>
          )}
        </div>
      )}
      <div className={CARD}>
        {(promo.data ?? []).length === 0 && (
          <p className="text-hint p-4">{t('admin.none')}</p>
        )}
        {(promo.data ?? []).map((c) => (
          <div className={ROW} key={c.code}>
            <div className="flex flex-col">
              <code className="text-fg">{c.code}</code>
              <span className="text-hint text-xs">
                {c.plan} · {c.days} {t('adminOps.promo.daysShort')} · {c.used}/
                {c.used + c.uses_left}
                {c.expires_at ? ` · ${formatDate(c.expires_at)}` : ''}
              </span>
            </div>
            {canEdit && c.uses_left > 0 && (
              <button
                className={BTN_DANGER}
                disabled={disable.isPending}
                onClick={() => disable.mutate(c.code)}
                type="button"
              >
                {t('adminOps.promo.disable')}
              </button>
            )}
          </div>
        ))}
      </div>
      <h2 className="text-fg font-semibold">{t('adminOps.promo.referrals')}</h2>
      <div className={CARD}>
        {(refs.data ?? []).length === 0 && (
          <p className="text-hint p-4">{t('admin.none')}</p>
        )}
        {(refs.data ?? []).map((r) => (
          <div className={ROW} key={r.referrer_id}>
            <div className="flex flex-col">
              <span className="text-fg">{r.referrer_id}</span>
              <span className="text-hint text-xs">
                {t('adminOps.promo.refLine', {
                  invited: r.invited,
                  activated: r.activated,
                  rewarded: r.rewarded,
                })}
              </span>
            </div>
            {canEdit && (
              <button
                className={BTN}
                onClick={() => setCancelId(r.referrer_id)}
                type="button"
              >
                {t('adminOps.promo.cancelRewards')}
              </button>
            )}
          </div>
        ))}
      </div>
      <ConfirmSheet
        confirmLabel={t('admin.confirm')}
        error={cancel.error}
        onClose={() => setCancelId(null)}
        onConfirm={() =>
          cancelId != null &&
          cancel.mutate(cancelId, { onSuccess: () => setCancelId(null) })
        }
        open={cancelId != null}
        pending={cancel.isPending}
        text={t('adminOps.promo.cancelWarn')}
        title={t('adminOps.promo.cancelRewards')}
      />
    </div>
  );
}
