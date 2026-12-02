import { useEffect, useMemo, useState } from 'react';
import { classifyError, type ErrorInfo } from '@/shared/lib/apiErrors';
import { diagnose, type Diagnosis } from '@/shared/lib/diagnoseNetwork';
import type { ErrorKind } from '@/shared/lib/errorCatalog';
import {
  type AutoMode,
  autoRetryDelay,
  MAX_AUTO_RETRIES,
  resolveKind,
} from '@/shared/lib/errorView';

/** Автоповтор запроса, пока сервер просыпается (счётчик живёт выше экрана ошибки:
 * после `refetch` экран на миг исчезает). */
export interface AutoRetry {
  attempt: number;
  next: () => void;
}

interface ErrorView {
  /** `null` — идёт диагностика: показываем индикатор. */
  kind: ErrorKind | null;
  info: ErrorInfo;
}

export function useErrorView(error: unknown, auto?: AutoRetry): ErrorView {
  const info = useMemo(() => classifyError(error), [error]);
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);

  useEffect(() => {
    if (info.kind !== 'unreachable') return;
    let cancelled = false;
    setDiagnosis(null);
    void diagnose().then((result) => {
      if (!cancelled) setDiagnosis(result);
    });
    return () => {
      cancelled = true;
    };
  }, [info]);

  const mode: AutoMode = !auto
    ? 'off'
    : auto.attempt >= MAX_AUTO_RETRIES
      ? 'exhausted'
      : 'active';
  const delay = auto
    ? autoRetryDelay(info.kind, diagnosis, auto.attempt)
    : null;
  const next = auto?.next;

  useEffect(() => {
    if (delay === null || !next) return;
    const timer = setTimeout(next, delay);
    return () => clearTimeout(timer);
  }, [delay, next]);

  return {
    kind: resolveKind(info.kind, diagnosis, mode),
    info,
  };
}
