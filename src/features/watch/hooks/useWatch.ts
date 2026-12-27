import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  addPerson,
  checkPerson,
  fetchCandidates,
  fetchProfile,
  fetchWatch,
  removePerson,
  saveKeywords,
  setStories,
  type Keywords,
  type WatchState,
} from '@/features/watch/api';
import { queryKeys } from '@/shared/api/queryKeys';

export const useWatch = () =>
  useQuery({ queryKey: queryKeys.watch, queryFn: fetchWatch });

export const useCandidates = (enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.watchCandidates,
    queryFn: fetchCandidates,
    enabled,
  });

export const useProfile = (userId: number) =>
  useQuery({
    queryKey: queryKeys.watchProfile(userId),
    queryFn: () => fetchProfile(userId),
  });

/** Все действия возвращают полное состояние: кладём его в кэш как есть. */
function useWatchAction<V>(fn: (variables: V) => Promise<WatchState>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (state) => {
      queryClient.setQueryData(queryKeys.watch, state);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.watchCandidates,
      });
    },
  });
}

export const useAddPerson = () => useWatchAction<number>(addPerson);
export const useRemovePerson = () => useWatchAction<number>(removePerson);
export const useSetStories = () =>
  useWatchAction<{ userId: number; enabled: boolean }>(({ userId, enabled }) =>
    setStories(userId, enabled),
  );
export const useSaveKeywords = () => useWatchAction<Keywords>(saveKeywords);

/** «Проверить сейчас»: обновляет и список, и открытую карточку. */
export function useCheckNow(userId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => checkPerson(userId),
    onSuccess: ({ state }) => {
      queryClient.setQueryData(queryKeys.watch, state);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.watchProfile(userId),
      });
    },
  });
}
