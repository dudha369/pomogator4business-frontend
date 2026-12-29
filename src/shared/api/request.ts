import axios, { type AxiosError } from 'axios';
import { initData, retrieveRawInitData } from '@tma.js/sdk-react';
import { ApiError, apiErrorFromResponse } from '@/shared/api/ApiError';
import { getWebToken, setWebToken } from '@/shared/api/webSession';
import { API_BASE_URL } from '@/shared/api/config';
import { GLOBAL_BLOCK_CODES } from '@/shared/lib/errorCatalog';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export { API_BASE_URL, ApiError };

const INIT_DATA_HEADER = 'X-Telegram-Init-Data';

export function getInitDataRaw(): string | undefined {
  try {
    const raw = initData.raw();
    if (raw) return raw;
  } catch {}
  try {
    return retrieveRawInitData() || undefined;
  } catch {
    return undefined;
  }
}

export function initDataHeader(): Record<string, string> {
  const raw = getInitDataRaw();
  if (raw) return { [INIT_DATA_HEADER]: raw };
  const token = getWebToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function toApiError(error: AxiosError): ApiError {
  const response = error.response;
  if (!response) {
    return new ApiError({
      isNetworkError: true,
      isTimeout: error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT',
    });
  }
  return apiErrorFromResponse(response.status, response.data, response.headers);
}

const authEvents = new EventTarget();

/** Сервер закрыл приложение целиком (сеанс устарел, перерыв, доступ отозван,
 * бан): экран ошибки вместо приложения, а не сбой одной страницы. */
export function onBlocked(callback: (error: ApiError) => void): () => void {
  const handler = (event: Event) =>
    callback((event as CustomEvent<ApiError>).detail);
  authEvents.addEventListener('blocked', handler);
  return () => authEvents.removeEventListener('blocked', handler);
}

function blocksApp(error: ApiError): boolean {
  if (error.code) return GLOBAL_BLOCK_CODES.has(error.code);
  return error.status === 401;
}

const http = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 30_000,
});

http.interceptors.request.use((config) => {
  for (const [name, value] of Object.entries(initDataHeader())) {
    config.headers.set(name, value);
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    if (!axios.isAxiosError(error)) return Promise.reject(error);

    const apiError = toApiError(error);
    const web = !getInitDataRaw() && !!getWebToken();
    if (web && apiError.status === 401) {
      // веб-сеанс истёк или отозван: снова экран входа
      setWebToken(null);
      window.location.reload();
    }
    // из браузера эти разделы закрыты: это отказ страницы, а не всего приложения
    const closedForWeb =
      web &&
      apiError.status === 403 &&
      /^\/api\/(admin|userbot)/.test(error.config?.url ?? '');
    if (!closedForWeb && blocksApp(apiError)) {
      authEvents.dispatchEvent(
        new CustomEvent('blocked', { detail: apiError }),
      );
    }
    return Promise.reject(apiError);
  },
);

interface RequestOptions {
  signal?: AbortSignal;
}

const toUrl = (endpoint: string) => `/${endpoint.replace(/^\/+/, '')}`;

export const request = async <T = unknown>(
  endpoint: string,
  method: Method = 'GET',
  data?: unknown,
  options?: RequestOptions,
): Promise<{ data: T }> => {
  const response = await http.request<T>({
    url: toUrl(endpoint),
    method,
    data,
    signal: options?.signal,
  });
  return { data: response.data };
};

export const requestBlob = async (
  endpoint: string,
  options?: RequestOptions,
): Promise<Blob> => {
  const response = await http.request<Blob>({
    url: toUrl(endpoint),
    method: 'GET',
    responseType: 'blob',
    signal: options?.signal,
  });
  return response.data;
};
