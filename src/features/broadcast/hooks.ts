import { useQuery } from '@tanstack/react-query';

import {
  fetchAnnouncement,
  fetchBroadcast,
  fetchBroadcasts,
  fetchRecipients,
} from '@/features/broadcast/api';
import { isLive } from '@/features/broadcast/lib';
import { queryKeys } from '@/shared/api/queryKeys';

const key = (...parts: unknown[]) => [
  ...queryKeys.admin,
  'broadcast',
  ...parts,
];

/** Список; пока что-то идёт, обновляется раз в 5 секунд. */
export const useBroadcasts = () =>
  useQuery({
    queryKey: key('list'),
    queryFn: fetchBroadcasts,
    refetchInterval: (q) =>
      q.state.data?.some((b) => isLive(b.status) || b.status === 'paused')
        ? 5000
        : false,
  });

export const useBroadcast = (id: number | null) =>
  useQuery({
    queryKey: key('one', id),
    queryFn: () => fetchBroadcast(id as number),
    enabled: id !== null,
    refetchInterval: (q) =>
      q.state.data && isLive(q.state.data.status) ? 3000 : false,
  });

export const useRecipients = (id: number | null, offset: number) =>
  useQuery({
    queryKey: key('recipients', id, offset),
    queryFn: () => fetchRecipients(id as number, offset),
    enabled: id !== null,
  });

export const useAnnouncement = () =>
  useQuery({
    queryKey: [...queryKeys.admin, 'announcement'],
    queryFn: fetchAnnouncement,
  });
