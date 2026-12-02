import { useAppStatus } from '@/features/admin/hooks/useAdmin';
import { formatDate } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';

/** Плановый (ещё не начавшийся) перерыв и перерыв, который видит персонал. */
export function MaintenanceBanner() {
  const { t } = useLocale();
  const { data } = useAppStatus();
  const m = data?.maintenance;
  if (!m) return null;
  const text = m.active
    ? (m.text ?? t('admin.banner.active'))
    : t('admin.banner.planned', {
        from: formatDate(m.starts_at),
        to: m.until ? formatDate(m.until) : '…',
      });
  return (
    <div className="mb-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-600">
      🛠 {text}
    </div>
  );
}
