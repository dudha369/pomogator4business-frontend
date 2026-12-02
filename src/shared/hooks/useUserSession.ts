import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { localeApi } from '@/shared/api/locale';
import { onBlocked, type ApiError } from '@/shared/api/request';
import { isInTelegram } from '@/shared/lib/telegramEnv';
import type { AutoRetry } from '@/shared/hooks/useErrorView';
import type { LocaleCode } from '@/shared/i18n/types';

export type SessionState =
  | { status: 'booting' }
  | { status: 'auth_error' }
  | { status: 'error'; error: unknown; retry: () => void; auto?: AutoRetry }
  | { status: 'ready'; locale: LocaleCode };

export function useSessionQuery(ready: boolean) {
  const inTelegram = useMemo(() => isInTelegram(ready), [ready]);

  const query = useQuery({
    queryKey: queryKeys.session,
    queryFn: ({ signal }) => localeApi.get(signal),
    enabled: ready && inTelegram,
    // повторы ведёт диагностика (useErrorView): иначе холодный старт Render — это
    // до полутора минут спиннера, прежде чем пользователь что-то увидит
    retry: false,
  });

  return { ...query, inTelegram };
}

export function useUserSession(ready: boolean): SessionState {
  const { data, error, isLoading, refetch, inTelegram } =
    useSessionQuery(ready);

  // сервер закрыл приложение целиком (сеанс, перерыв, доступ, бан)
  const [fatal, setFatal] = useState<ApiError | null>(null);
  useEffect(() => onBlocked(setFatal), []);

  // счётчик автоповторов живёт здесь: после refetch экран ошибки на миг пропадает
  const attempts = useRef(0);
  useEffect(() => {
    if (data) attempts.current = 0;
  }, [data]);
  const next = useCallback(() => {
    attempts.current += 1;
    void refetch();
  }, [refetch]);
  const retry = useCallback(() => {
    attempts.current = 0;
    void refetch();
  }, [refetch]);

  if (!ready || (inTelegram && isLoading)) return { status: 'booting' };
  if (!inTelegram) return { status: 'auth_error' };
  if (fatal) {
    // сеанс и перерыв лечит только перезапуск мини-приложения
    return {
      status: 'error',
      error: fatal,
      retry: () => window.location.reload(),
    };
  }
  if (error || !data) {
    return {
      status: 'error',
      error,
      retry,
      auto: { attempt: attempts.current, next },
    };
  }

  return { status: 'ready', locale: data.locale };
}
