import { invoice } from '@tma.js/sdk-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  cancelSubscription,
  createInvoice,
  fetchBilling,
  redeemPromo,
} from '@/features/billing/api';
import type { PaidPlan, Period } from '@/features/billing/types';
import { queryKeys } from '@/shared/api/queryKeys';

export const useBilling = () =>
  useQuery({ queryKey: queryKeys.billing, queryFn: fetchBilling });

/** После оплаты перечитываем тариф и состояние подписки. */
function useRefresh() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.plan });
    void queryClient.invalidateQueries({ queryKey: queryKeys.billing });
  };
}

/** Счёт открывается окном Telegram; вне Telegram — ссылкой. Начисляет тариф сервер
 * по `successful_payment`, поэтому при любом исходе просто перечитываем данные. */
export function useBuy() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: async ({
      plan,
      period,
    }: {
      plan: PaidPlan;
      period: Period;
    }) => {
      const { url } = await createInvoice(plan, period);
      if (invoice.isSupported()) {
        await invoice.openUrl(url);
      } else {
        window.open(url, '_blank');
      }
    },
    onSettled: refresh,
  });
}

export function usePromo() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: redeemPromo, onSuccess: refresh });
}

export function useCancelSubscription() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: cancelSubscription, onSuccess: refresh });
}
