import { apiGet, apiPost } from '@/shared/api/client';
import type {
  BillingState,
  PaidPlan,
  Period,
  PromoResult,
} from '@/features/billing/types';

export const fetchBilling = () => apiGet<BillingState>('/api/billing');

export const createInvoice = (plan: PaidPlan, period: Period) =>
  apiPost<{ url: string }>('/api/billing/invoice', { plan, period });

export const redeemPromo = (code: string) =>
  apiPost<PromoResult>('/api/billing/promo', { code });

export const cancelSubscription = () =>
  apiPost<{ ok: boolean }>('/api/billing/subscription/cancel', {});
