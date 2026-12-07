import { useState } from 'react';

import { BTN, BTN_ACCENT, CARD, ROW } from '@/features/admin/components/ui';
import { useStats } from '@/features/admin/hooks/useAdmin';
import type { StatsOut } from '@/features/admin/types';
import { useLocale } from '@/shared/i18n';

const DAYS = [7, 30, 90] as const;
const pct = (v: number | null) => (v == null ? '—' : `${Math.round(v * 100)}%`);

/** Линия DAU без библиотек: SVG polyline по точкам за период. */
function Sparkline({ series }: { series: StatsOut['activity']['series'] }) {
  const max = Math.max(1, ...series.map((p) => p.dau));
  const step = series.length > 1 ? 300 / (series.length - 1) : 0;
  const points = series
    .map(
      (p, i) =>
        `${(i * step).toFixed(1)},${(58 - (p.dau / max) * 54).toFixed(1)}`,
    )
    .join(' ');
  return (
    <svg className="text-accent w-full" role="img" viewBox="0 0 300 60">
      <polyline
        fill="none"
        points={points}
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function Bar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  return (
    <div className="flex flex-col gap-1 px-4 py-2">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <b>{value}</b>
      </div>
      <div className="bg-line h-2 overflow-hidden rounded-full">
        <div
          className="bg-accent h-full"
          style={{ width: `${max ? (value / max) * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}

const mb = (n: number) => `${Math.round(n / 1048576)} МБ`;

/** Статистика платформы: только агрегаты, содержимое переписок не используется. */
export function StatsTab() {
  const { t } = useLocale();
  const [days, setDays] = useState<number>(30);
  const query = useStats(days);
  const s = query.data;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {DAYS.map((d) => (
          <button
            className={d === days ? BTN_ACCENT : BTN}
            key={d}
            onClick={() => setDays(d)}
            type="button"
          >
            {d}
          </button>
        ))}
      </div>
      {!s && <div className="page__status">{t('admin.loading')}</div>}
      {s && (
        <>
          <div className={CARD}>
            <div className={ROW}>
              <span>DAU / WAU / MAU</span>
              <b>
                {s.activity.dau} / {s.activity.wau} / {s.activity.mau}
              </b>
            </div>
            <div className={ROW}>
              <span>{t('adminOps.stats.retention')}</span>
              <b>
                {pct(s.activity.retention.d1)} · {pct(s.activity.retention.d7)}{' '}
                · {pct(s.activity.retention.d30)}
              </b>
            </div>
            <div className="px-4 py-3">
              <Sparkline series={s.activity.series} />
            </div>
          </div>
          <h2 className="text-fg font-semibold">
            {t('adminOps.stats.funnel')}
          </h2>
          <div className={CARD}>
            {(
              [
                ['started', s.funnel.started],
                ['connected', s.funnel.connected],
                ['caught', s.funnel.caught],
                ['paid', s.funnel.paid],
              ] as const
            ).map(([k, v]) => (
              <Bar
                key={k}
                label={t(`adminOps.stats.funnel.${k}`)}
                max={s.funnel.started}
                value={v}
              />
            ))}
          </div>
          <div className={CARD}>
            <div className={ROW}>
              <span>{t('adminOps.stats.money')}</span>
              <b>
                {s.money.stars_paid} ★ ({s.money.stars_refunded} ↩)
              </b>
            </div>
            <div className={ROW}>
              <span>{t('adminOps.stats.conversion')}</span>
              <b>
                {s.funnel.started ? pct(s.funnel.paid / s.funnel.started) : '—'}
              </b>
            </div>
            <div className={ROW}>
              <span>{t('adminOps.stats.connections')}</span>
              <b>
                {s.breakdown.connections.business} /{' '}
                {s.breakdown.connections.userbot} /{' '}
                {s.breakdown.connections.mirrors}
              </b>
            </div>
            <div className={ROW}>
              <span>{t('adminOps.stats.archive')}</span>
              <b>
                {s.breakdown.archive.entries} ·{' '}
                {mb(s.breakdown.archive.media_bytes)}
              </b>
            </div>
          </div>
          <h2 className="text-fg font-semibold">
            {t('adminOps.stats.commands')}
          </h2>
          <div className={CARD}>
            {s.commands.length === 0 && (
              <p className="text-hint p-4">{t('admin.none')}</p>
            )}
            {s.commands.map((c) => (
              <div className={ROW} key={c.command}>
                <span>{c.command}</span>
                <span className="text-hint text-sm">
                  {c.count}
                  {c.errors ? ` · ⚠ ${c.errors}` : ''}
                </span>
              </div>
            ))}
          </div>
          {(
            [
              ['sources', s.breakdown.sources],
              ['locales', s.breakdown.locales],
              ['timezones', s.breakdown.timezones],
            ] as const
          ).map(([k, items]) => (
            <div key={k}>
              <h2 className="text-fg mb-2 font-semibold">
                {t(`adminOps.stats.${k}`)}
              </h2>
              <div className={CARD}>
                {items.map((i) => (
                  <div className={ROW} key={i.name}>
                    <span>{i.name}</span>
                    <b>{i.count}</b>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
