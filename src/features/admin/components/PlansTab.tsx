import { useState } from 'react';

import { saveMatrix } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { BTN, BTN_ACCENT, CARD, INPUT } from '@/features/admin/components/ui';
import { useAdminAction, useMatrix } from '@/features/admin/hooks/useAdmin';
import {
  type Cell,
  cellKey as key,
  DEFAULT_CELL,
  matrixChanges,
  tk,
} from '@/features/admin/lib';
import type { Matrix, MatrixSaveOut } from '@/features/admin/types';
import { PLAN_NAMES } from '@/features/admin/types';
import { useMainButton } from '@/shared/hooks/useMainButton';
import { useLocale } from '@/shared/i18n';

function initialCells(matrix: Matrix) {
  return new Map<string, Cell>(
    matrix.rules.map((r) => [key(r.plan, r.feature), r]),
  );
}

/** Матрица «функции × тарифы»: черновик правится локально и сохраняется разом. */
export function PlansTab({ canEdit }: { canEdit: boolean }) {
  const { t } = useLocale();
  const query = useMatrix();
  if (!query.data) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }
  return (
    <Editor canEdit={canEdit} key={query.dataUpdatedAt} matrix={query.data} />
  );
}

function Editor({ matrix, canEdit }: { matrix: Matrix; canEdit: boolean }) {
  const { t } = useLocale();
  const save = useAdminAction(saveMatrix);
  const server = initialCells(matrix);
  const [cells, setCells] = useState(server);
  const [limits, setLimits] = useState(
    () =>
      new Map<string, number | null>(
        matrix.limits.map((l) => [key(l.plan, l.metric), l.value]),
      ),
  );
  const [resets, setResets] = useState(new Set<string>());
  const [open, setOpen] = useState<string | null>(null);
  const [warn, setWarn] = useState<MatrixSaveOut | null>(null);
  const [notice, setNotice] = useState<MatrixSaveOut | null>(null);

  const cell = (plan: string, name: string) =>
    cells.get(key(plan, name)) ?? DEFAULT_CELL;
  const setCell = (plan: string, name: string, patch: Partial<Cell>) =>
    setCells((prev) =>
      new Map(prev).set(key(plan, name), { ...cell(plan, name), ...patch }),
    );

  const { features, limits: limitChanges } = matrixChanges(
    matrix,
    server,
    cells,
    limits,
    resets,
  );
  const dirty = features.length + limitChanges.length > 0;

  function send(confirm: boolean) {
    save.mutate(
      { features, limits: limitChanges, confirm },
      {
        onSuccess: (res) => {
          if (res.saved) {
            setWarn(null);
            setNotice(res.warnings.length ? res : null);
          } else setWarn(res);
        },
      },
    );
  }
  useMainButton({
    text: t('adminOps.plans.save'),
    isEnabled: !save.isPending,
    isVisible: canEdit && dirty,
    isLoading: save.isPending,
    onClick: () => send(false),
  });

  function applyPreset() {
    setCells((prev) => {
      const next = new Map(prev);
      for (const r of matrix.preset.features)
        next.set(key(r.plan, r.feature), r);
      return next;
    });
    setLimits((prev) => {
      const next = new Map(prev);
      for (const l of matrix.preset.limits)
        next.set(key(l.plan, l.metric), l.value);
      return next;
    });
  }

  const groups = [...new Set(matrix.features.map((f) => f.group))];
  return (
    <div className="flex flex-col gap-4">
      {notice && (
        <p className="text-hint text-sm">
          {notice.warnings
            .map((w) =>
              t('adminOps.plans.closedNote', {
                plan: w.plan,
                name: w.name,
                n: w.recent_users ?? 0,
              }),
            )
            .join(' · ')}
        </p>
      )}
      <section className="flex flex-col gap-2">
        <h2 className="text-fg font-semibold">
          {t('adminOps.plans.features')}
        </h2>
        <div className={CARD}>
          <div className="grid grid-cols-[1fr_repeat(3,3.5rem)] gap-1 px-4 py-2 text-xs">
            <span />
            {PLAN_NAMES.map((p) => (
              <span className="text-hint text-center" key={p}>
                {p}
              </span>
            ))}
          </div>
          {groups.map((g) => (
            <div key={g}>
              <p className="text-hint bg-card px-4 py-1 text-xs uppercase">
                {g}
              </p>
              {matrix.features
                .filter((f) => f.group === g)
                .map((f) => (
                  <div className="px-4 py-2" key={f.name}>
                    <div className="grid grid-cols-[1fr_repeat(3,3.5rem)] items-center gap-1">
                      <button
                        className="text-fg truncate text-left"
                        onClick={() => setOpen(open === f.name ? null : f.name)}
                        type="button"
                      >
                        {f.name}
                      </button>
                      {PLAN_NAMES.map((p) => {
                        const c = cell(p, f.name);
                        return (
                          <label className="flex justify-center" key={p}>
                            <input
                              checked={c.enabled}
                              disabled={!canEdit}
                              onChange={(e) =>
                                setCell(p, f.name, {
                                  enabled: e.target.checked,
                                })
                              }
                              type="checkbox"
                            />
                            {c.quota ? (
                              <span className="text-hint ml-1 text-xs">
                                {c.quota}
                              </span>
                            ) : null}
                          </label>
                        );
                      })}
                    </div>
                    {open === f.name && (
                      <div className="mt-2 flex flex-col gap-2">
                        {PLAN_NAMES.map((p) => {
                          const c = cell(p, f.name);
                          return (
                            <div className="flex items-center gap-2" key={p}>
                              <span className="text-hint w-10 text-xs">
                                {p}
                              </span>
                              <input
                                className={INPUT}
                                disabled={!canEdit}
                                inputMode="numeric"
                                onChange={(e) =>
                                  setCell(p, f.name, {
                                    quota: e.target.value
                                      ? Math.max(1, Number(e.target.value))
                                      : null,
                                  })
                                }
                                placeholder={t('adminOps.plans.noQuota')}
                                value={c.quota ?? ''}
                              />
                              <select
                                className={INPUT}
                                disabled={!canEdit}
                                onChange={(e) =>
                                  setCell(p, f.name, {
                                    period: e.target.value as Cell['period'],
                                  })
                                }
                                value={c.period}
                              >
                                {(['day', 'week', 'month'] as const).map(
                                  (x) => (
                                    <option key={x} value={x}>
                                      {t(tk(`adminOps.period.${x}`))}
                                    </option>
                                  ),
                                )}
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-fg font-semibold">{t('adminOps.plans.limits')}</h2>
        <div className={CARD}>
          {[...new Set(matrix.limits.map((l) => l.metric))].map((metric) => (
            <div className="px-4 py-2" key={metric}>
              <p className="text-fg mb-1 text-sm">{metric}</p>
              <div className="grid grid-cols-3 gap-2">
                {PLAN_NAMES.map((p) => {
                  const k = key(p, metric);
                  const l = matrix.limits.find(
                    (x) => x.plan === p && x.metric === metric,
                  );
                  return (
                    <div className="flex flex-col gap-1" key={p}>
                      <input
                        className={INPUT}
                        disabled={!canEdit || resets.has(k)}
                        inputMode="numeric"
                        onChange={(e) =>
                          setLimits((prev) =>
                            new Map(prev).set(
                              k,
                              e.target.value === ''
                                ? null
                                : Math.max(0, Number(e.target.value)),
                            ),
                          )
                        }
                        placeholder="∞"
                        value={limits.get(k) ?? ''}
                      />
                      {canEdit && l?.custom && !resets.has(k) && (
                        <button
                          className="text-hint text-xs underline"
                          onClick={() => setResets((s) => new Set(s).add(k))}
                          type="button"
                        >
                          {t('adminOps.plans.reset')}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <button className={BTN} onClick={applyPreset} type="button">
            {t('adminOps.plans.preset')}
          </button>
          <button
            className={BTN_ACCENT}
            disabled={!dirty || save.isPending}
            onClick={() => send(false)}
            type="button"
          >
            {t('adminOps.plans.save')}
          </button>
        </div>
      )}
      <ConfirmSheet
        confirmLabel={t('admin.confirm')}
        error={save.error}
        onClose={() => setWarn(null)}
        onConfirm={() => send(true)}
        open={warn != null}
        pending={save.isPending}
        text={t('adminOps.plans.destructive', {
          list: (warn?.warnings ?? [])
            .filter((w) => w.kind === 'destructive')
            .map((w) => `${w.plan}/${w.name}`)
            .join(', '),
        })}
        title={t('adminOps.plans.confirmTitle')}
      />
    </div>
  );
}
