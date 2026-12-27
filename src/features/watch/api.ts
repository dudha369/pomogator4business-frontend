import type { Schema } from '@/shared/api/schema';
import { apiDelete, apiGet, apiPost, apiPut } from '@/shared/api/client';
import { request } from '@/shared/api/request';

export type WatchState = Schema<'WatchOut'>;
export type Keywords = Schema<'Keywords'>;
export type Candidate = Schema<'Candidate'>;
export type Profile = Schema<'ProfileOut'>;

export const fetchWatch = () => apiGet<WatchState>('/api/watch');
export const fetchCandidates = () =>
  apiGet<Candidate[]>('/api/watch/candidates');
export const fetchProfile = (userId: number) =>
  apiGet<Profile>(`/api/watch/people/${userId}`);
export const addPerson = (userId: number) =>
  apiPost<WatchState>('/api/watch/people', { user_id: userId });
export const removePerson = (userId: number) =>
  apiDelete<WatchState>(`/api/watch/people/${userId}`);
export const setStories = (userId: number, enabled: boolean) =>
  request<WatchState>(`/api/watch/people/${userId}`, 'PATCH', {
    enabled,
  }).then((res) => res.data);
export const checkPerson = (userId: number) =>
  apiPost<Schema<'CheckOut'>>(`/api/watch/people/${userId}/check`, {});
export const saveKeywords = (keywords: Keywords) =>
  apiPut<WatchState>('/api/watch/keywords', keywords);
