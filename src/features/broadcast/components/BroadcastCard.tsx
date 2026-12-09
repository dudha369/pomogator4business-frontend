import { useState } from 'react';

import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { BTN, BTN_DANGER, CARD, ROW } from '@/features/admin/components/ui';
import { useAdminAction } from '@/features/admin/hooks/useAdmin';
import { formatDate, tk } from '@/features/admin/lib';
import {
  cancelBroadcast,
  deleteBroadcast,
  pauseBroadcast,
  resumeBroadcast,
  retryBroadcast,
} from '@/features/broadcast/api';
import { broadcastError } from '@/features/broadcast/errors';
import { useBroadcast } from '@/features/broadcast/hooks';
import { progress } from '@/features/broadcast/lib';
import { useLocale } from '@/shared/i18n';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

interface Props {
  id: number;
  canEdit: boolean;
  onBack: () => void;
  onEdit: (id: number) => void;
}

/** Отчёт по рассылке: счётчики, ход, нажатия кнопок и управление. */
export function BroadcastCard({ id, canEdit, onBack, onEdit }: Props) {
  const { t } = useLocale();
  const { data, error, refetch } = useBroadcast(id);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const pause = useAdminAction(pauseBroadcast);
  const resume = useAdminAction(resumeBroadcast);
  const cancel = useAdminAction(cancelBroadcast);
  const retry = useAdminAction(retryBroadcast);
  const remove = useAdminAction(deleteBroadcast);

  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (!data) return null;
  const r = data.report;
  const actionError =
    pause.error ?? resume.error ?? retry.error ?? remove.error;
  const counts: [string, number][] = [
    ['total', r.total],
    ['sent', r.sent],
    ['blocked', r.blocked],
    ['failed', r.failed],
    ['skipped', r.skipped],
    ['pending', r.pending],
  ];

  return (
    <div className="flex flex-col gap-4">
      <button type="button" className={`${BTN} self-start`} onClick={onBack}>
        ‹ {t('broadcast.back')}
      </button>
      <div>
        <h2 className="text-fg text-lg font-semibold">
          {r.dry_run ? '🧪 ' : ''}#{r.id} {r.title || '—'}
        </h2>
        <p className="text-hint text-sm">
          {t(tk(`broadcast.status.${r.status}`))}
          {r.status === 'scheduled' && r.scheduled_at
            ? ` · ${formatDate(r.scheduled_at)}`
            : ''}
        </p>
        {r.pause_reason && (
          <p className="text-sm text-red-500">
            {t('broadcast.pauseReason', { v: r.pause_reason })}
          </p>
        )}
      </div>

      {r.total > 0 && (
        <div className="bg-card h-2 overflow-hidden rounded-full">
          <div
            className="bg-accent h-full"
            style={{ width: `${progress(r)}%` }}
          />
        </div>
      )}

      <div className={CARD}>
        {counts.map(([key, value]) => (
          <div key={key} className={ROW}>
            <span className="text-hint text-sm">
              {t(tk(`broadcast.count.${key}`))}
            </span>
            <b className="text-fg">{value}</b>
          </div>
        ))}
        {r.rich_fallback > 0 && (
          <div className={ROW}>
            <span className="text-hint text-sm">
              {t('broadcast.count.rich')}
            </span>
            <b className="text-fg">{r.rich_fallback}</b>
          </div>
        )}
        {r.would_send !== null && (
          <div className={ROW}>
            <span className="text-hint text-sm">
              {t('broadcast.count.would')}
            </span>
            <b className="text-fg">{r.would_send}</b>
          </div>
        )}
        {r.buttons
          .filter((b) => b.kind === 'cb')
          .map((b) => (
            <div key={b.n} className={ROW}>
              <span className="text-hint text-sm">
                {t('broadcast.count.clicks', { text: b.text })}
              </span>
              <b className="text-fg">{b.clicks}</b>
            </div>
          ))}
      </div>

      {r.status === 'running' && r.pending > 0 && (
        <p className="text-hint text-sm">
          {t('broadcast.eta', {
            n: Math.max(1, Math.round(r.eta_seconds / 60)),
          })}
        </p>
      )}

      {canEdit && (
        <div className="flex flex-wrap gap-2">
          {r.status === 'running' && (
            <button
              type="button"
              className={BTN}
              onClick={() => pause.mutate(id)}
            >
              {t('broadcast.pause')}
            </button>
          )}
          {r.status === 'paused' && (
            <button
              type="button"
              className={BTN}
              onClick={() => resume.mutate(id)}
            >
              {t('broadcast.resume')}
            </button>
          )}
          {['scheduled', 'running', 'paused'].includes(r.status) && (
            <button
              type="button"
              className={BTN_DANGER}
              onClick={() => setConfirmCancel(true)}
            >
              {t('broadcast.cancel')}
            </button>
          )}
          {r.failed > 0 && ['done', 'paused'].includes(r.status) && (
            <button
              type="button"
              className={BTN}
              onClick={() => retry.mutate(id)}
            >
              {t('broadcast.retry', { n: r.failed })}
            </button>
          )}
          {r.status === 'draft' && (
            <>
              <button type="button" className={BTN} onClick={() => onEdit(id)}>
                {t('broadcast.edit')}
              </button>
              <button
                type="button"
                className={BTN_DANGER}
                onClick={() => remove.mutate(id, { onSuccess: onBack })}
              >
                {t('broadcast.delete')}
              </button>
            </>
          )}
        </div>
      )}
      {actionError != null && (
        <p className="text-sm text-red-500">{broadcastError(t, actionError)}</p>
      )}

      <ConfirmSheet
        open={confirmCancel}
        title={t('broadcast.cancel.title')}
        text={t('broadcast.cancel.text')}
        pending={cancel.isPending}
        error={cancel.error}
        onClose={() => setConfirmCancel(false)}
        onConfirm={() =>
          cancel.mutate(id, { onSuccess: () => setConfirmCancel(false) })
        }
      />
    </div>
  );
}
