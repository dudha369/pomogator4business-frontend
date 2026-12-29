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

export type FeatureName =
  | 'linkscan'
  | 'userbot'
  | 'watch'
  | 'userbot_stories'
  | 'web_login'
  | 'private_mode'
  | 'mirrors'
  | 'ai'
  | 'games'
  | 'emoji_clock'
  | 'broadcast'
  | 'scamcheck'
  | 'autoresponder'
  | 'reminders'
  | 'scheduled'
  | 'stt'
  | 'story'
  | 'gift_notices';
export const FEATURE_NAMES: readonly FeatureName[] = [
  'linkscan',
  'userbot',
  'watch',
  'userbot_stories',
  'web_login',
  'private_mode',
  'mirrors',
  'ai',
  'games',
  'emoji_clock',
  'broadcast',
  'scamcheck',
  'autoresponder',
  'reminders',
  'scheduled',
  'stt',
  'story',
  'gift_notices',
];

export type BanDuration = '1h' | '1d' | '7d' | 'perm';

// --- задача 30: тарифы, команды, деньги, статистика, здоровье -------------------------------
export type Matrix = Schema<'AdminMatrixOut'>;
export type MatrixRule = Schema<'AdminMatrixRule'>;
export type MatrixIn = Schema<'AdminMatrixIn'>;
export type MatrixSaveOut = Schema<'AdminMatrixSaveOut'>;
export type FeatureChange = Schema<'AdminFeatureChange'>;
export type LimitChange = Schema<'AdminLimitChange'>;
export type CommandRow = Schema<'AdminCommandOut'>;
export type CommandIn = Schema<'AdminCommandIn'>;
export type PaymentRow = Schema<'AdminPaymentOut'>;
export type PaymentsSummary = Schema<'AdminPaymentsSummaryOut'>;
export type PromoRow = Schema<'AdminPromoOut'>;
export type PromoIn = Schema<'AdminPromoIn'>;
export type ReferrerRow = Schema<'AdminReferrerOut'>;
export type StatsOut = Schema<'AdminStatsOut'>;
export type HealthOut = Schema<'AdminHealthOut'>;
export const PLAN_NAMES = ['free', 'pro', 'max'] as const;
