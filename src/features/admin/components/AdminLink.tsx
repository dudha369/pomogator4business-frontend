import { Link } from 'react-router-dom';

import { MaintenanceBanner } from '@/features/admin/components/MaintenanceBanner';
import { TestBanner } from '@/features/admin/components/TestBanner';
import { useAdminMe } from '@/features/admin/hooks/useAdmin';
import { AnnouncementBanner } from '@/features/broadcast/components/AnnouncementBanner';
import { ROUTES } from '@/shared/constants/routes';
import { useLocale } from '@/shared/i18n';

/** Баннер планового перерыва и объявление (всем) и ссылка в панель (только персоналу). */
export function AdminLink() {
  const { t } = useLocale();
  const me = useAdminMe();
  return (
    <>
      <MaintenanceBanner />
      <AnnouncementBanner />
      {me.data?.permissions.includes('test') && <TestBanner />}
      {me.data?.role && (
        <Link
          className="border-line bg-card text-fg mb-4 flex items-center justify-between rounded-2xl border px-4 py-3 active:opacity-70"
          to={ROUTES.admin}
        >
          <span>🛡 {t('admin.link')}</span>
          <span className="text-accent text-sm">→</span>
        </Link>
      )}
    </>
  );
}
