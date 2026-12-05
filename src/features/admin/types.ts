import type { Schema } from '@/shared/api/schema';

export type AdminMe = Schema<'AdminMeOut'>;
export type AdminOverview = Schema<'AdminOverviewOut'>;
export type AppStatus = Schema<'AdminAppStatusOut'>;
export type UsersPage = Schema<'AdminUsersOut'>;
export type UserCard = Schema<'AdminUserCardOut'>;
export type AdminRow = Schema<'AdminRow'>;
export type AuditRow = Schema<'AdminAuditOut'>;
export type MaintenanceIn = Schema<'AdminMaintenanceIn'>;
export type TestStatus = Schema<'AdminTestStatusOut'>;
export type TestReset = Schema<'AdminTestResetOut'>;
export type TestPlanIn = Schema<'AdminTestPlanIn'>;
export type TestSimIn = Schema<'AdminTestSimIn'>;
export type TestNotifyOut = Schema<'AdminTestNotifyOut'>;

export type FeatureName = 'linkscan' | 'userbot' | 'mirrors' | 'ai' | 'games';
export const FEATURE_NAMES: readonly FeatureName[] = [
  'linkscan',
  'userbot',
  'mirrors',
  'ai',
  'games',
];

export type BanDuration = '1h' | '1d' | '7d' | 'perm';
