import type {
  Announcement,
  BroadcastDetail,
  BroadcastPreview,
  BroadcastRecipient,
  BroadcastRow,
  Draft,
  Media,
  SegmentSpec,
} from '@/features/broadcast/types';
import {
  API_BASE_URL,
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  initDataHeader,
} from '@/shared/api/client';
import { apiErrorFromResponse } from '@/shared/api/ApiError';

const base = '/api/admin';

export const fetchBroadcasts = () =>
  apiGet<BroadcastRow[]>(`${base}/broadcasts`);
export const fetchBroadcast = (id: number) =>
  apiGet<BroadcastDetail>(`${base}/broadcasts/${id}`);

const payload = (d: Draft) => ({
  title: d.title,
  format: d.format,
  body: d.body,
  buttons: d.buttons,
  segment: d.segment,
});

/** Создать или обновить черновик; возвращает id. */
export async function saveBroadcast(d: Draft): Promise<number> {
  if (d.id === null) {
    const created = await apiPost<{ id: number }>(
      `${base}/broadcasts`,
      payload(d),
    );
    return created.id;
  }
  await apiPut(`${base}/broadcasts/${d.id}`, payload(d));
  return d.id;
}

export const deleteBroadcast = (id: number) =>
  apiDelete(`${base}/broadcasts/${id}`);

export const previewBroadcast = (v: { id: number; segment: SegmentSpec }) =>
  apiPost<BroadcastPreview>(`${base}/broadcasts/${v.id}/preview`, {
    segment: v.segment,
  });

export const fetchRecipients = (id: number, offset: number) =>
  apiGet<BroadcastRecipient[]>(
    `${base}/broadcasts/${id}/recipients?offset=${offset}&limit=50`,
  );

export const testBroadcast = (id: number) =>
  apiPost<{ outcome: string }>(`${base}/broadcasts/${id}/test`, {});
export const dryRunBroadcast = (id: number) =>
  apiPost<{ id: number; would_send: number }>(
    `${base}/broadcasts/${id}/dry-run`,
    {},
  );
export const startBroadcast = (v: { id: number; at: number | null }) =>
  apiPost(`${base}/broadcasts/${v.id}/start`, {
    confirm: true,
    scheduled_at: v.at,
  });
export const pauseBroadcast = (id: number) =>
  apiPost(`${base}/broadcasts/${id}/pause`, {});
export const resumeBroadcast = (id: number) =>
  apiPost(`${base}/broadcasts/${id}/resume`, {});
export const cancelBroadcast = (id: number) =>
  apiPost(`${base}/broadcasts/${id}/cancel`, { confirm: true });
export const retryBroadcast = (id: number) =>
  apiPost<{ count: number }>(`${base}/broadcasts/${id}/retry`, {});

export const resolveUsers = (tokens: string[]) =>
  apiPost<{ ids: number[]; unknown: string[] }>(
    `${base}/broadcasts/resolve-users`,
    { tokens },
  );

/** Файл уходит сырым телом (без multipart): тип — в Content-Type, имя — в query. */
export async function uploadMedia(file: File): Promise<Media> {
  const response = await fetch(
    `${API_BASE_URL}${base}/broadcasts/media?name=${encodeURIComponent(file.name)}`,
    {
      method: 'POST',
      headers: {
        ...initDataHeader(),
        'Content-Type': file.type || 'application/octet-stream',
      },
      body: file,
    },
  );
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) throw apiErrorFromResponse(response.status, data);
  return data as Media;
}

export const fetchAnnouncement = () =>
  apiGet<Announcement>(`${base}/announcement`);
export const putAnnouncement = (v: {
  texts: Record<string, string>;
  until: number | null;
}) => apiPut<Announcement>(`${base}/announcement`, v);
export const deleteAnnouncement = () =>
  apiDelete<Announcement>(`${base}/announcement`);
