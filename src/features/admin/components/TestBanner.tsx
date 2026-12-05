import { Link } from 'react-router-dom';

import { useTestStatus } from '@/features/admin/hooks/useAdmin';
import { tk } from '@/features/admin/lib';
import { ROUTES } from '@/shared/constants/routes';
import { useLocale } from '@/shared/i18n';

/** Плашка на Главной, пока включена подмена тарифа или имитация (режим тестирования). */
export function TestBanner() {
  const { t } = useLocale();
  const { data } = useTestStatus();
  if (!data || (!data.plan && Object.keys(data.sim).length === 0)) return null;
  const what = [
    data.plan ? t('admin.test.whatPlan', { plan: data.plan }) : null,
    Object.keys(data.sim).length ? t('admin.test.whatSim') : null,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <Link
      className="mb-4 flex items-center justify-between rounded-2xl border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-sm text-sky-600 active:opacity-70"
      to={`${ROUTES.admin}?tab=test`}
    >
      <span>🧪 {t(tk('admin.test.banner'), { what })}</span>
      <span>→</span>
    </Link>
  );
}
