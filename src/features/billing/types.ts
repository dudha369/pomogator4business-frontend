import type { Schema } from '@/shared/api/schema';

type Offer = Schema<'OfferOut'>;

export type BillingState = Schema<'BillingOut'>;
export type PromoResult = Schema<'PromoOut'>;
export type PaidPlan = Offer['plan'];
export type Period = Offer['period'];
