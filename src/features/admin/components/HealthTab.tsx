import { useState } from 'react';

import { runTool } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { BTN, CARD, ROW } from '@/features/admin/components/ui';
import { useAdminAction, useHealth } from '@/features/admin/hooks/useAdmin';
import { formatDate, splitHealthChecks, tk } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';

const HEAVY = new Set(['retention', 'backfill']);
const TOOLS = ['clear-caches', 'test-notice', 'retention', 'backfill'] as const;
const mb = (n: number | null) =>
  n == null ? '—' : `${Math.round(n / 1048576)} МБ`;

/** Здоровье системы и ручные инструменты (отчёт `/health/deep` плюс размер БД и VT). */
export function HealthTab({ canTools }: { canTools: boolean }) {
  const { t } = useLocale();
  const query = useHealth();
  const tool = useAdminAction(runTool);
  const [ask, setAsk] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const h = query.data;
  if (!h) return <div className="page__status">{t('admin.loading')}</div>;

  const { system, features } = splitHealthChecks(h.checks);

  function run(name: string) {
    tool.mutate(name, {
      onSuccess: () => {
        setAsk(null);
        setDone(name);
      },
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className={CARD}>
        <div className={ROW}>
          <span>{t('adminOps.health.status')}</span>
          <b>{h.status}</b>
        </div>
        <div className={ROW}>
          <span>{t('adminOps.health.build')}</span>
          <b>{h.build.slice(0, 8) || '—'}</b>
        </div>
        <div className={ROW}>
          <span>{t('adminOps.health.migration')}</span>
          <b>
            {h.migration ?? '—'} / {h.migration_repo}
          </b>
        </div>
        <div className={ROW}>
          <span>{t('adminOps.health.db')}</span>
          <b>{mb(h.db.bytes)}</b>
        </div>
        <div className={ROW}>
          <span>VirusTotal</span>
          <b>
            {h.virustotal.enabled
              ? `${h.virustotal.used}/${h.virustotal.limit || '∞'}${h.virustotal.exhausted ? ' ⛔' : ''}`
              : '—'}
          </b>
        </div>
      </div>
      <h2 className="text-fg font-semibold">
        {t('adminOps.health.functions')}
      </h2>
      <div className={CARD}>
        {features.map((f) => (
          <div className={ROW} key={f.name}>
            <span>{t(tk(`admin.feat.${f.name}`))}</span>
            <b className={f.state === 'error' ? 'text-destructive' : undefined}>
              {t(tk(`adminOps.fnState.${f.state}`))}
            </b>
          </div>
        ))}
      </div>
      <h2 className="text-fg font-semibold">{t('adminOps.health.checks')}</h2>
      <div className={CARD}>
        {system.map((c) => (
          <div className={ROW} key={String(c.name)}>
            <span>{String(c.name)}</span>
            <b>{String(c.status)}</b>
          </div>
        ))}
      </div>
      {h.db.tables.length > 0 && (
        <>
          <h2 className="text-fg font-semibold">
            {t('adminOps.health.tables')}
          </h2>
          <div className={CARD}>
            {h.db.tables.map((x) => (
              <div className={ROW} key={x.name}>
                <span>{x.name}</span>
                <span className="text-hint text-sm">{mb(x.bytes)}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <h2 className="text-fg font-semibold">{t('adminOps.health.env')}</h2>
      <div className={CARD}>
        {Object.entries(h.env).map(([k, v]) => (
          <div className={ROW} key={k}>
            <span className="text-sm">{k}</span>
            <span>{v ? '✓' : '—'}</span>
          </div>
        ))}
      </div>
      {Object.keys(h.retention).length > 0 && (
        <>
          <h2 className="text-fg font-semibold">
            {t('adminOps.health.retention')}
          </h2>
          <div className={CARD}>
            {Object.entries(h.retention).map(([k, r]) => (
              <div className={ROW} key={k}>
                <span className="text-sm">{k}</span>
                <span className="text-hint text-xs">
                  {r.ok === false ? '⚠ ' : ''}
                  {formatDate(Number(r.at ?? 0))}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      {canTools && (
        <>
          <h2 className="text-fg font-semibold">
            {t('adminOps.health.tools')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {TOOLS.map((name) => (
              <button
                className={BTN}
                disabled={tool.isPending}
                key={name}
                onClick={() => (HEAVY.has(name) ? setAsk(name) : run(name))}
                type="button"
              >
                {t(tk(`adminOps.tool.${name}`))}
              </button>
            ))}
          </div>
          {done && (
            <p className="text-hint text-sm">
              {t('adminOps.health.done', {
                name: t(tk(`adminOps.tool.${done}`)),
              })}
            </p>
          )}
        </>
      )}
      <ConfirmSheet
        confirmLabel={t('admin.confirm')}
        error={tool.error}
        onClose={() => setAsk(null)}
        onConfirm={() => ask && run(ask)}
        open={ask != null}
        pending={tool.isPending}
        text={ask ? t(tk(`adminOps.toolWarn.${ask}`)) : undefined}
        title={ask ? t(tk(`adminOps.tool.${ask}`)) : ''}
      />
    </div>
  );
}
