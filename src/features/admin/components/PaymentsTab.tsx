import { useState } from 'react';

import { findPayment, refundPayment } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import {
  BTN,
  BTN_DANGER,
  CARD,
  INPUT,
  ROW,
} from '@/features/admin/components/ui';
import {
  useAdminAction,
  usePayments,
  usePaymentsSummary,
} from '@/features/admin/hooks/useAdmin';
import { formatDate, tk } from '@/features/admin/lib';
import type { PaymentRow } from '@/features/admin/types';
import { useLocale } from '@/shared/i18n';

const PAGE = 30;

/** Платежи Stars: сводка, список с фильтром, поиск по charge_id, возврат. */
export function PaymentsTab({ canRefund }: { canRefund: boolean }) {
  const { t } = useLocale();
  const [offset, setOffset] = useState(0);
  const [status, setStatus] = useState('');
  const [charge, setCharge] = useState('');
  const [found, setFound] = useState<PaymentRow[] | null>(null);
  const [target, setTarget] = useState<PaymentRow | null>(null);
  const list = usePayments(offset, status);
  const summary = usePaymentsSummary();
  const refund = useAdminAction(refundPayment);

  async function search() {
    setFound(charge.trim() ? await findPayment(charge.trim()) : null);
  }
  const rows = found ?? list.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      {summary.data && (
        <div className={CARD}>
          <div className={ROW}>
            <span>{t('adminOps.pay.paid')}</span>
            <b>
              {summary.data.stars_paid} ★ · {summary.data.count_paid}
            </b>
          </div>
          <div className={ROW}>
            <span>{t('adminOps.pay.refunded')}</span>
            <b>
              {summary.data.stars_refunded} ★ · {summary.data.count_refunded}
            </b>
          </div>
          <div className={ROW}>
            <span>{t('adminOps.pay.payers')}</span>
            <b>{summary.data.payers}</b>
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <input
          className={INPUT}
          onChange={(e) => setCharge(e.target.value)}
          placeholder="charge_id"
          value={charge}
        />
        <button className={BTN} onClick={() => void search()} type="button">
          {t('adminOps.pay.find')}
        </button>
      </div>
      <div className="flex gap-2">
        {['', 'paid', 'refunded'].map((s) => (
          <button
            className={BTN}
            key={s}
            onClick={() => {
              setStatus(s);
              setOffset(0);
              setFound(null);
            }}
            type="button"
          >
            {t(tk(`adminOps.pay.status.${s || 'all'}`))}
          </button>
        ))}
      </div>
      <div className={CARD}>
        {rows.length === 0 && (
          <p className="text-hint p-4">{t('admin.none')}</p>
        )}
        {rows.map((p) => (
          <div className="flex flex-col gap-1 px-4 py-3" key={p.id}>
            <div className="flex items-center justify-between">
              <span className="text-fg">
                #{p.id} · {p.owner_id}
              </span>
              <b>{p.amount} ★</b>
            </div>
            <span className="text-hint text-xs">
              {p.plan}/{p.period} · {p.kind} · {p.status} ·{' '}
              {formatDate(p.created_at)}
            </span>
            {canRefund && p.status === 'paid' && (
              <button
                className={`${BTN_DANGER} self-start`}
                onClick={() => setTarget(p)}
                type="button"
              >
                {t('adminOps.pay.refund')}
              </button>
            )}
          </div>
        ))}
      </div>
      {!found && (
        <div className="flex gap-2">
          <button
            className={BTN}
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - PAGE))}
            type="button"
          >
            ‹
          </button>
          <button
            className={BTN}
            disabled={(list.data?.length ?? 0) < PAGE}
            onClick={() => setOffset(offset + PAGE)}
            type="button"
          >
            ›
          </button>
        </div>
      )}
      <ConfirmSheet
        confirmLabel={t('adminOps.pay.refund')}
        error={refund.error}
        onClose={() => setTarget(null)}
        onConfirm={() =>
          target &&
          refund.mutate(target.id, { onSuccess: () => setTarget(null) })
        }
        open={target != null}
        pending={refund.isPending}
        text={t('adminOps.pay.refundWarn', { id: target?.id ?? 0 })}
        title={t('adminOps.pay.refund')}
      />
    </div>
  );
}
