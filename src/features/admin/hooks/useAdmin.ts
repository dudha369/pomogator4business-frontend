import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchAdmins,
  fetchAppStatus,
  fetchAudit,
  fetchCommands,
  fetchHealth,
  fetchMatrix,
  fetchPayments,
  fetchPaymentsSummary,
  fetchPromo,
  fetchReferrals,
  fetchStats,
  fetchMe,
  fetchOverview,
  fetchTest,
  fetchUser,
  fetchUsers,
  type UsersFilter,
} from '@/features/admin/api';
import { queryKeys } from '@/shared/api/queryKeys';

/** Роль нужна только для показа ссылки и вкладок: сервер всё равно проверяет права сам. */
export const useAdminMe = () =>
  useQuery({
    queryKey: queryKeys.adminMe,
    queryFn: fetchMe,
    staleTime: 60_000,
  });

export const useAppStatus = () =>
  useQuery({
    queryKey: queryKeys.appStatus,
    queryFn: fetchAppStatus,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

export const useOverview = () =>
  useQuery({
    queryKey: [...queryKeys.admin, 'overview'],
    queryFn: fetchOverview,
  });

export const useUsers = (filter: UsersFilter) =>
  useQuery({
    queryKey: queryKeys.adminUsers(filter),
    queryFn: () => fetchUsers(filter),
  });

export const useUserCard = (id: number) =>
  useQuery({ queryKey: queryKeys.adminUser(id), queryFn: () => fetchUser(id) });

export const useAdmins = () =>
  useQuery({ queryKey: [...queryKeys.admin, 'admins'], queryFn: fetchAdmins });

export const useAudit = (offset: number) =>
  useQuery({
    queryKey: [...queryKeys.admin, 'audit', offset],
    queryFn: () => fetchAudit(offset),
  });

/** Любое изменяющее действие: после успеха перечитываем всё админское и статус приложения. */
export function useAdminAction<V, R = unknown>(fn: (v: V) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin });
      void queryClient.invalidateQueries({ queryKey: queryKeys.appStatus });
    },
  });
}

export const useTestStatus = (enabled = true) =>
  useQuery({
    queryKey: [...queryKeys.admin, 'test'],
    queryFn: fetchTest,
    enabled,
  });

/** Действие режима тестирования: тариф и статусы меняются везде, поэтому перечитываем план. */
export function useTestAction<V, R = unknown>(fn: (v: V) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin });
      void queryClient.invalidateQueries({ queryKey: queryKeys.plan });
      void queryClient.invalidateQueries({ queryKey: queryKeys.home });
    },
  });
}

// --- задача 30 -------------------------------------------------------------------------------
export const useMatrix = () =>
  useQuery({
    queryKey: [...queryKeys.admin, 'matrix'],
    queryFn: fetchMatrix,
  });

export const useCommands = () =>
  useQuery({
    queryKey: [...queryKeys.admin, 'commands'],
    queryFn: fetchCommands,
  });

export const usePayments = (offset: number, status: string) =>
  useQuery({
    queryKey: [...queryKeys.admin, 'payments', offset, status],
    queryFn: () => fetchPayments(offset, status),
  });

export const usePaymentsSummary = () =>
  useQuery({
    queryKey: [...queryKeys.admin, 'payments-summary'],
    queryFn: fetchPaymentsSummary,
  });

export const usePromo = () =>
  useQuery({ queryKey: [...queryKeys.admin, 'promo'], queryFn: fetchPromo });

export const useReferrals = () =>
  useQuery({
    queryKey: [...queryKeys.admin, 'referrals'],
    queryFn: fetchReferrals,
  });

export const useStats = (days: number) =>
  useQuery({
    queryKey: [...queryKeys.admin, 'stats', days],
    queryFn: () => fetchStats(days),
    staleTime: 60_000,
  });

export const useHealth = () =>
  useQuery({
    queryKey: [...queryKeys.admin, 'health'],
    queryFn: fetchHealth,
    refetchInterval: 30_000,
  });
