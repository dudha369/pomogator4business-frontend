import { ApiError } from '@/shared/api/ApiError';
import type { TranslationKey } from '@/shared/i18n';
import type {
  BanDuration,
  FeatureChange,
  LimitChange,
  Matrix,
  MatrixRule,
} from '@/features/admin/types';

const SECONDS: Record<Exclude<BanDuration, 'perm'>, number> = {
  '1h': 3600,
  '1d': 86400,
  '7d': 7 * 86400,
};

/** Срок бана → unix-секунды конца (`null` — навсегда). */
export function untilFor(duration: BanDuration, nowSeconds: number) {
  return duration === 'perm' ? null : nowSeconds + SECONDS[duration];
}

/** Значение `<input type="datetime-local">` → unix-секунды (`null`, если пусто или неверно). */
export function parseLocalDateTime(value: string): number | null {
  if (!value) return null;
  const ms = new Date(value).getTime();
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : null;
}

/** Текст ошибки админского действия по коду и уточнению сервера. */
export function adminErrorKey(error: unknown): TranslationKey {
  if (!(error instanceof ApiError)) return 'admin.err.generic';
  switch (error.code) {
    case 'admin_forbidden':
      return 'admin.err.forbidden';
    case 'rate_limited':
      return 'admin.err.rateLimited';
    case 'not_found':
      return 'admin.err.notFound';
    case 'conflict':
      return error.reason === 'self'
        ? 'admin.err.self'
        : error.reason === 'staff_target'
          ? 'admin.err.staffTarget'
          : 'admin.err.generic';
    case 'bad_request':
      return 'admin.err.badRequest';
    default:
      return 'admin.err.generic';
  }
}

export const formatDate = (seconds: number | null | undefined) =>
  seconds ? new Date(seconds * 1000).toLocaleString() : '—';

/** Ключ перевода, собранный из данных (`admin.mode.${mode}`): набор значений закрыт схемой API. */
export const tk = (key: string) => key as TranslationKey;

// --- матрица тарифов (задача 30) --------------------------------------------------------------
export type Cell = Pick<MatrixRule, 'enabled' | 'quota' | 'period'>;
/** Функция без строки в `plan_features` доступна без ограничений. */
export const DEFAULT_CELL: Cell = { enabled: true, quota: null, period: 'day' };
const sameCell = (a: Cell, b: Cell) =>
  a.enabled === b.enabled && a.quota === b.quota && a.period === b.period;
export const cellKey = (plan: string, name: string) => `${plan}:${name}`;

/**
 * Черновик матрицы → список изменений для сервера. Ячейка, вернувшаяся к умолчанию, шлёт
 * `clear` (строка удаляется), а не «включено без квоты»; нетронутое не отправляется.
 */
export function matrixChanges(
  matrix: Matrix,
  server: ReadonlyMap<string, Cell>,
  cells: ReadonlyMap<string, Cell>,
  limits: ReadonlyMap<string, number | null>,
  resets: ReadonlySet<string>,
): { features: FeatureChange[]; limits: LimitChange[] } {
  const features: FeatureChange[] = [];
  for (const f of matrix.features) {
    for (const plan of matrix.plans) {
      const k = cellKey(plan, f.name);
      const was = server.get(k) ?? DEFAULT_CELL;
      const now = cells.get(k) ?? DEFAULT_CELL;
      if (sameCell(was, now)) continue;
      features.push(
        sameCell(now, DEFAULT_CELL)
          ? { plan, feature: f.name, clear: true }
          : { plan, feature: f.name, ...now },
      );
    }
  }
  const changed: LimitChange[] = [];
  for (const l of matrix.limits) {
    const k = cellKey(l.plan, l.metric);
    if (resets.has(k))
      changed.push({ plan: l.plan, metric: l.metric, clear: true });
    else if ((limits.get(k) ?? null) !== l.value)
      changed.push({
        plan: l.plan,
        metric: l.metric,
        value: limits.get(k) ?? null,
      });
  }
  return { features, limits: changed };
}

const FEATURE_PREFIX = 'feature:';

/** Отчёт здоровья: системные проверки отдельно от статусов переключаемых функций. */
export function splitHealthChecks(checks: readonly Record<string, unknown>[]) {
  const system: Record<string, unknown>[] = [];
  const features: { name: string; state: string }[] = [];
  for (const check of checks) {
    const name = String(check.name);
    if (!name.startsWith(FEATURE_PREFIX)) {
      system.push(check);
      continue;
    }
    const info = check.info as { state?: string } | undefined;
    features.push({
      name: name.slice(FEATURE_PREFIX.length),
      state: info?.state ?? 'no_data',
    });
  }
  return { system, features };
}
