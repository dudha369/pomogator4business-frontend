import { useState } from 'react';

import { putAccess, putMaintenance } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import {
  BTN,
  BTN_ACCENT,
  CARD,
  INPUT,
  ROW,
} from '@/features/admin/components/ui';
import { useAdminAction, useOverview } from '@/features/admin/hooks/useAdmin';
import { adminErrorKey, parseLocalDateTime, tk } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';

type Mode = 'soft' | 'full';

export function ModeTab() {
  const { t } = useLocale();
  const overview = useOverview();
  const maintenance = useAdminAction(putMaintenance);
  const access = useAdminAction(putAccess);
  const [mode, setMode] = useState<Mode>('soft');
  const [text, setText] = useState('');
  const [starts, setStarts] = useState('');
  const [until, setUntil] = useState('');
  const [confirm, setConfirm] = useState<'on' | 'off' | null>(null);
  const [limit, setLimit] = useState<string | null>(null);

  if (!overview.data) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }
  const current = overview.data.maintenance;
  const acc = overview.data.access;

  function submit() {
    maintenance.mutate(
      confirm === 'off'
        ? { mode: null, confirm: true }
        : {
            mode,
            text: text.trim() || null,
            starts_at: parseLocalDateTime(starts),
            until: parseLocalDateTime(until),
            confirm: true,
          },
      { onSuccess: () => setConfirm(null) },
    );
  }

  return (
    <>
      <h2 className="section__title">{t('admin.mode.maintenance')}</h2>
      <div className={`${CARD} mb-4`}>
        <div className={ROW}>
          <span className="text-hint">{t('admin.ov.maintenance')}</span>
          <span className="text-fg font-medium">
            {current
              ? t(tk(`admin.mode.${current.mode}`))
              : t('admin.mode.off')}
          </span>
        </div>
        <div className="flex flex-col gap-3 p-4">
          <div className="flex gap-2">
            {(['soft', 'full'] as const).map((m) => (
              <button
                className={m === mode ? BTN_ACCENT : BTN}
                key={m}
                onClick={() => setMode(m)}
                type="button"
              >
                {t(tk(`admin.mode.${m}`))}
              </button>
            ))}
          </div>
          <p className="text-hint text-sm">
            {t(mode === 'soft' ? 'admin.mode.hintSoft' : 'admin.mode.hintFull')}
          </p>
          <textarea
            className={INPUT}
            maxLength={500}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('admin.mode.text')}
            rows={2}
            value={text}
          />
          <label className="text-hint text-xs">
            {t('admin.mode.startsAt')}
            <input
              className={INPUT}
              onChange={(e) => setStarts(e.target.value)}
              type="datetime-local"
              value={starts}
            />
          </label>
          <label className="text-hint text-xs">
            {t('admin.mode.until')}
            <input
              className={INPUT}
              onChange={(e) => setUntil(e.target.value)}
              type="datetime-local"
              value={until}
            />
          </label>
          <div className="flex gap-2">
            <button
              className={BTN_ACCENT}
              onClick={() => setConfirm('on')}
              type="button"
            >
              {t('admin.mode.enable')}
            </button>
            {current && (
              <button
                className={BTN}
                onClick={() => setConfirm('off')}
                type="button"
              >
                {t('admin.mode.disable')}
              </button>
            )}
          </div>
        </div>
      </div>

      <h2 className="section__title">{t('admin.access.title')}</h2>
      <div className={CARD}>
        {(['open', 'admins', 'beta'] as const).map((m) => (
          <button
            className={`${ROW} w-full text-left`}
            key={m}
            onClick={() =>
              access.mutate({ mode: m, new_per_day: acc.new_per_day })
            }
            type="button"
          >
            <span className="text-fg">{t(tk(`admin.access.${m}`))}</span>
            {acc.mode === m && <span className="text-accent">✓</span>}
          </button>
        ))}
        <div className="flex flex-col gap-2 p-4">
          <label className="text-hint text-xs">
            {t('admin.access.newPerDay')}
            <input
              className={INPUT}
              inputMode="numeric"
              onChange={(e) => setLimit(e.target.value.replace(/\D/g, ''))}
              value={limit ?? acc.new_per_day?.toString() ?? ''}
            />
          </label>
          <button
            className={BTN}
            disabled={limit == null || access.isPending}
            onClick={() =>
              access.mutate(
                {
                  mode: acc.mode,
                  new_per_day: limit ? Number(limit) : null,
                },
                { onSuccess: () => setLimit(null) },
              )
            }
            type="button"
          >
            {t('admin.save')}
          </button>
          <p className="text-hint text-xs">{t('admin.access.hint')}</p>
          {access.isError && (
            <p className="text-sm text-red-500">
              {t(adminErrorKey(access.error))}
            </p>
          )}
        </div>
      </div>

      <ConfirmSheet
        error={maintenance.error}
        onClose={() => setConfirm(null)}
        onConfirm={submit}
        open={confirm != null}
        pending={maintenance.isPending}
        text={
          confirm === 'off'
            ? t('admin.mode.confirmOff')
            : t('admin.mode.confirmOn', { mode: t(tk(`admin.mode.${mode}`)) })
        }
        title={t('admin.mode.maintenance')}
      />
    </>
  );
}
