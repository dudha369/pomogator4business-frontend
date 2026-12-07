import type {
  AdminMe,
  AdminOverview,
  AdminRow,
  AppStatus,
  AuditRow,
  CommandIn,
  CommandRow,
  HealthOut,
  Matrix,
  MatrixIn,
  MatrixSaveOut,
  PaymentRow,
  PaymentsSummary,
  PromoIn,
  PromoRow,
  ReferrerRow,
  StatsOut,
  MaintenanceIn,
  TestNotifyOut,
  TestPlanIn,
  TestReset,
  TestSimIn,
  TestStatus,
  UserCard,
  UsersPage,
} from '@/features/admin/types';
import { apiDelete, apiGet, apiPost, apiPut } from '@/shared/api/client';

const base = '/api/admin';

export const fetchMe = () => apiGet<AdminMe>(`${base}/me`);
export const fetchAppStatus = () => apiGet<AppStatus>('/api/app-status');
export const fetchOverview = () => apiGet<AdminOverview>(`${base}/overview`);

export interface UsersFilter {
  q: string;
  banned: boolean;
  offset: number;
}

export const fetchUsers = (f: UsersFilter) => {
  const params = new URLSearchParams({ offset: String(f.offset) });
  if (f.q.trim()) params.set('q', f.q.trim());
  if (f.banned) params.set('banned', 'true');
  return apiGet<UsersPage>(`${base}/users?${params}`);
};

export const fetchUser = (id: number) =>
  apiGet<UserCard>(`${base}/users/${id}`);
export const fetchAdmins = () => apiGet<AdminRow[]>(`${base}/admins`);
export const fetchAudit = (offset: number) =>
  apiGet<AuditRow[]>(`${base}/audit?offset=${offset}`);

export const banUser = (v: {
  id: number;
  reason: string | null;
  until: number | null;
}) =>
  apiPost(`${base}/users/${v.id}/ban`, {
    reason: v.reason,
    until: v.until,
    confirm: true,
  });
export const unbanUser = (id: number) =>
  apiPost(`${base}/users/${id}/unban`, {});
export const freezeUser = (id: number) =>
  apiPost(`${base}/users/${id}/freeze`, {});
export const unfreezeUser = (id: number) =>
  apiPost(`${base}/users/${id}/unfreeze`, {});
export const warnUser = (v: { id: number; reason: string | null }) =>
  apiPost(`${base}/users/${v.id}/warn`, { reason: v.reason });
export const saveNote = (v: { id: number; note: string | null }) =>
  apiPut(`${base}/users/${v.id}/note`, { note: v.note });
export const setLabel = (v: { id: number; label: string; on: boolean }) =>
  apiPut(`${base}/users/${v.id}/labels/${v.label}`, { on: v.on });
export const userAction = (v: {
  id: number;
  action:
    | 'disconnect-userbot'
    | 'disconnect-mirror'
    | 'reset-alerts'
    | 'reset-counters';
}) =>
  apiPost(
    `${base}/users/${v.id}/${v.action}`,
    v.action.startsWith('disconnect') ? { confirm: true } : {},
  );
export const amnesty = () =>
  apiPost<{ count: number }>(`${base}/amnesty`, { confirm: true });

export const putMaintenance = (body: MaintenanceIn) =>
  apiPut(`${base}/maintenance`, body);
export const putAccess = (v: {
  mode: 'open' | 'admins' | 'beta';
  new_per_day: number | null;
}) => apiPut(`${base}/access`, v);
export const putFeature = (v: {
  name: string;
  mode: 'on' | 'off' | 'list';
  reason: string | null;
}) =>
  apiPut(`${base}/features/${v.name}`, {
    mode: v.mode,
    reason: v.reason,
    confirm: true,
  });
export const putAdmin = (v: { id: number; role: 'admin' | 'support' }) =>
  apiPut(`${base}/admins/${v.id}`, { role: v.role, confirm: true });
export const removeAdmin = (id: number) => apiDelete(`${base}/admins/${id}`);

/** Режим тестирования (задача 37): действия только над собой, id цели в запросах нет. */
export const fetchTest = () => apiGet<TestStatus>(`${base}/test`);
export const putTestPlan = (v: TestPlanIn) =>
  apiPut<TestStatus>(`${base}/test/plan`, v);
export const deleteTestPlan = () => apiDelete<TestStatus>(`${base}/test/plan`);
export const putTestSim = (v: TestSimIn) =>
  apiPut<TestStatus>(`${base}/test/sim`, v);
export const deleteTestSim = () => apiDelete<TestStatus>(`${base}/test/sim`);
export const resetTestOnboarding = () =>
  apiPost<TestStatus>(`${base}/test/onboarding`, { confirm: true });
export const resetTestData = () =>
  apiPost<TestReset>(`${base}/test/reset`, { confirm: true });
export const sendTestSamples = () =>
  apiPost<TestNotifyOut>(`${base}/test/notify`, {});

// --- задача 30 -------------------------------------------------------------------------------
export const fetchMatrix = () => apiGet<Matrix>(`${base}/plans/matrix`);
export const saveMatrix = (body: MatrixIn) =>
  apiPut<MatrixSaveOut>(`${base}/plans/matrix`, body);
export const fetchCommands = () => apiGet<CommandRow[]>(`${base}/commands`);
export const putCommand = (v: { module: string; body: CommandIn }) =>
  apiPut(`${base}/commands/${v.module}`, v.body);
export const fetchPayments = (offset: number, status: string) => {
  const params = new URLSearchParams({ offset: String(offset) });
  if (status) params.set('status', status);
  return apiGet<PaymentRow[]>(`${base}/payments?${params}`);
};
export const findPayment = (chargeId: string) =>
  apiGet<PaymentRow[]>(
    `${base}/payments?charge_id=${encodeURIComponent(chargeId)}`,
  );
export const fetchPaymentsSummary = () =>
  apiGet<PaymentsSummary>(`${base}/payments/summary`);
export const refundPayment = (id: number) =>
  apiPost<{ result: string }>(`${base}/payments/${id}/refund`, {
    confirm: true,
  });
export const fetchPromo = () => apiGet<PromoRow[]>(`${base}/promo`);
export const createPromo = (body: PromoIn) => apiPost(`${base}/promo`, body);
export const disablePromo = (code: string) =>
  apiDelete(`${base}/promo/${encodeURIComponent(code)}`);
export const fetchReferrals = () => apiGet<ReferrerRow[]>(`${base}/referrals`);
export const cancelReferrals = (id: number) =>
  apiPost(`${base}/referrals/${id}/cancel`, { confirm: true });
export const fetchStats = (days: number) =>
  apiGet<StatsOut>(`${base}/stats?days=${days}`);
export const fetchHealth = () => apiGet<HealthOut>(`${base}/health`);
export const runTool = (name: string) =>
  apiPost<{ ok: boolean; detail: number | null }>(`${base}/tools/${name}`, {
    confirm: true,
  });
export const grantPlan = (v: {
  id: number;
  plan: 'pro' | 'max';
  days: number;
}) =>
  apiPost(`${base}/users/${v.id}/plan/grant`, {
    plan: v.plan,
    days: v.days,
  });
export const revokePlan = (id: number) =>
  apiPost(`${base}/users/${id}/plan/revoke`, { confirm: true });
