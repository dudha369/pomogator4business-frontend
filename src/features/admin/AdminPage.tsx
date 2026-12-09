import { useSearchParams } from 'react-router-dom';

import { CommandsTab } from '@/features/admin/components/CommandsTab';
import { HealthTab } from '@/features/admin/components/HealthTab';
import { PaymentsTab } from '@/features/admin/components/PaymentsTab';
import { PlansTab } from '@/features/admin/components/PlansTab';
import { PromoTab } from '@/features/admin/components/PromoTab';
import { StatsTab } from '@/features/admin/components/StatsTab';
import { AuditTab } from '@/features/admin/components/AuditTab';
import { FeaturesTab } from '@/features/admin/components/FeaturesTab';
import { ModeTab } from '@/features/admin/components/ModeTab';
import { OverviewTab } from '@/features/admin/components/OverviewTab';
import { StaffTab } from '@/features/admin/components/StaffTab';
import { TestTab } from '@/features/admin/components/TestTab';
import { UsersTab } from '@/features/admin/components/UsersTab';
import { BroadcastsTab } from '@/features/broadcast/BroadcastsTab';
import { BTN, BTN_ACCENT } from '@/features/admin/components/ui';
import { useAdminMe } from '@/features/admin/hooks/useAdmin';
import { tk } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

const TABS = [
  'overview',
  'users',
  'mode',
  'features',
  'stats',
  'health',
  'plans',
  'payments',
  'promo',
  'commands',
  'broadcasts',
  'staff',
  'audit',
  'test',
] as const;
type Tab = (typeof TABS)[number];

/** Вкладка → право, без которого её не показываем (сервер проверяет права сам). */
const NEEDS: Partial<Record<Tab, string>> = {
  mode: 'maintenance',
  features: 'features',
  test: 'test',
};

export function AdminPage() {
  const { t } = useLocale();
  const me = useAdminMe();
  const [params, setParams] = useSearchParams();

  if (me.isPending) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }
  if (me.isError) {
    return <ErrorState error={me.error} onRetry={() => void me.refetch()} />;
  }
  const { role, permissions } = me.data;
  if (!role) {
    return <div className="page__status">{t('admin.err.notFound')}</div>;
  }
  const allowed = TABS.filter((tab) => {
    const need = NEEDS[tab];
    return !need || permissions.includes(need);
  });
  const requested = params.get('tab') as Tab | null;
  const tab = requested && allowed.includes(requested) ? requested : 'overview';

  return (
    <div className="page">
      <header className="page__header">
        <h1>{t('admin.title')}</h1>
      </header>
      <nav className="mb-4 flex flex-wrap gap-2">
        {allowed.map((name) => (
          <button
            className={name === tab ? BTN_ACCENT : BTN}
            key={name}
            onClick={() => setParams({ tab: name }, { replace: true })}
            type="button"
          >
            {t(tk(`admin.tab.${name}`))}
          </button>
        ))}
      </nav>
      {tab === 'overview' && (
        <OverviewTab canAmnesty={permissions.includes('amnesty')} />
      )}
      {tab === 'users' && <UsersTab />}
      {tab === 'mode' && <ModeTab />}
      {tab === 'features' && <FeaturesTab />}
      {tab === 'stats' && <StatsTab />}
      {tab === 'health' && (
        <HealthTab canTools={permissions.includes('maintenance')} />
      )}
      {tab === 'plans' && (
        <PlansTab canEdit={permissions.includes('plans_edit')} />
      )}
      {tab === 'payments' && (
        <PaymentsTab canRefund={permissions.includes('refund')} />
      )}
      {tab === 'promo' && <PromoTab canEdit={permissions.includes('promo')} />}
      {tab === 'commands' && (
        <CommandsTab canEdit={permissions.includes('commands_edit')} />
      )}
      {tab === 'staff' && (
        <StaffTab canManage={permissions.includes('admins')} />
      )}
      {tab === 'broadcasts' && (
        <BroadcastsTab canEdit={permissions.includes('broadcast')} />
      )}
      {tab === 'audit' && <AuditTab />}
      {tab === 'test' && <TestTab />}
    </div>
  );
}
