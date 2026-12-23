import { useState } from 'react';

import { amnesty } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { BTN_DANGER, CARD, ROW } from '@/features/admin/components/ui';
import { useAdminAction, useOverview } from '@/features/admin/hooks/useAdmin';
import { formatDate, tk } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

export function OverviewTab({ canAmnesty }: { canAmnesty: boolean }) {
  const { t } = useLocale();
  const overview = useOverview();
  const action = useAdminAction(amnesty);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<number | null>(null);

  if (overview.isPending) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }
  if (overview.isError) {
    return (
      <ErrorState
        error={overview.error}
        onRetry={() => void overview.refetch()}
      />
    );
  }
  const o = overview.data;
  const m = o.maintenance;
  const off = o.features
    .filter((f) => f.mode !== 'on')
    .map((f) => t(tk(`admin.feat.${f.name}`)));
  const rows: [string, string | number][] = [
    [t('admin.ov.users'), o.users],
    [t('admin.ov.new24h'), o.new_24h],
    [t('admin.ov.dau'), o.dau],
    [t('admin.ov.wau'), o.wau],
    [t('admin.ov.mau'), o.mau],
    [t('admin.ov.banned'), o.banned],
    [t('admin.ov.business'), o.business],
    [t('admin.ov.paid'), `Pro ${o.paid_pro}, Max ${o.paid_max}`],
    [t('admin.ov.archiveEntries'), o.archive_entries],
    [t('admin.ov.archiveMedia'), Math.round(o.archive_bytes / 1024 / 1024)],
    [
      t('admin.ov.maintenance'),
      m
        ? `${t(tk(`admin.mode.${m.mode}`))}${m.active ? '' : ` (${t('admin.mode.planned')})`}${m.until ? ` · ${formatDate(m.until)}` : ''}`
        : t('admin.none'),
    ],
    [t('admin.ov.access'), t(tk(`admin.access.${o.access.mode}`))],
    [t('admin.ov.featuresOff'), off.join(', ') || t('admin.none')],
  ];

  return (
    <>
      <div className={`${CARD} mb-4`}>
        {rows.map(([label, value]) => (
          <div className={ROW} key={label}>
            <span className="text-hint">{label}</span>
            <span className="text-fg text-right font-medium">{value}</span>
          </div>
        ))}
      </div>
      {canAmnesty && o.banned > 0 && (
        <button
          className={BTN_DANGER}
          onClick={() => {
            setDone(null);
            setOpen(true);
          }}
          type="button"
        >
          🕊 {t('admin.ov.amnesty')}
        </button>
      )}
      {done != null && (
        <p className="text-hint mt-3 text-sm">
          {t('admin.ov.amnestyDone', { count: done })}
        </p>
      )}
      <ConfirmSheet
        error={action.error}
        onClose={() => setOpen(false)}
        onConfirm={() =>
          action.mutate(undefined, {
            onSuccess: (res) => {
              setDone(res.count);
              setOpen(false);
            },
          })
        }
        open={open}
        pending={action.isPending}
        text={`${t('admin.ov.amnestyText')}\n${t('admin.ov.banned')}: ${o.banned}`}
        title={t('admin.ov.amnesty')}
      />
    </>
  );
}
