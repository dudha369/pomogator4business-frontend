import { useState } from 'react';

import { BTN, CARD, INPUT } from '@/features/admin/components/ui';
import { useAdminAction } from '@/features/admin/hooks/useAdmin';
import { previewBroadcast, resolveUsers } from '@/features/broadcast/api';
import { RecipientsList } from '@/features/broadcast/components/RecipientsList';
import { broadcastError } from '@/features/broadcast/errors';
import { parseTokens, toggle } from '@/features/broadcast/lib';
import type {
  PrevOutcome,
  SegmentMode,
  SegmentSpec,
} from '@/features/broadcast/types';
import { useLocale } from '@/shared/i18n';

const MODES: SegmentMode[] = ['all', 'filter', 'list'];
const LANGS = ['ru', 'en', 'uk'];
const PLANS = ['free', 'pro', 'max'];
const LABELS = ['vip', 'beta', 'suspicious', 'trusted'];
const OUTCOMES: PrevOutcome[] = ['sent', 'not_sent', 'clicked', 'not_clicked'];
const SAMPLES = [null, 5, 10, 25, 50];

interface Props {
  segment: SegmentSpec;
  onChange: (segment: SegmentSpec) => void;
  /** Предпросмотр работает по сохранённой рассылке: при необходимости сохраняет черновик. */
  ensureSaved: () => Promise<number>;
}

function Chips({
  items,
  selected,
  onToggle,
}: {
  items: string[];
  selected: string[];
  onToggle: (item: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          className={`rounded-xl border px-3 py-1 text-sm active:opacity-70 ${
            selected.includes(item)
              ? 'bg-accent border-transparent text-white'
              : 'border-line bg-card text-fg'
          }`}
          onClick={() => onToggle(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

const numberOrNull = (value: string) => {
  const n = Number(value);
  return value && Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
};

/** Категории (И), поштучный список, исключения, доля и предпросмотр получателей. */
export function SegmentForm({ segment, onChange, ensureSaved }: Props) {
  const { t } = useLocale();
  const [include, setInclude] = useState('');
  const [exclude, setExclude] = useState('');
  const [unknown, setUnknown] = useState<string[]>([]);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [showList, setShowList] = useState(false);
  const preview = useAdminAction(previewBroadcast);
  const resolve = useAdminAction(resolveUsers);

  const set = (patch: Partial<SegmentSpec>) => {
    // любое условие делает режим «Все» режимом «По условиям»
    const mode =
      segment.mode === 'all' && !('mode' in patch) ? 'filter' : segment.mode;
    onChange({ ...segment, mode, ...patch });
  };

  const addUsers = async (key: 'include' | 'exclude', raw: string) => {
    const tokens = parseTokens(raw);
    if (tokens.length === 0) return;
    const res = await resolve.mutateAsync(tokens);
    setUnknown(res.unknown);
    const merged = [...new Set([...segment[key], ...res.ids])];
    const mode: SegmentMode =
      key === 'include' && segment.mode === 'all' ? 'list' : segment.mode;
    onChange({ ...segment, mode, [key]: merged });
    (key === 'include' ? setInclude : setExclude)('');
  };

  const refresh = async () => {
    const id = await ensureSaved();
    setSavedId(id);
    preview.mutate({ id, segment });
  };

  const info = preview.data;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            className={`rounded-xl border px-3 py-1 text-sm ${
              segment.mode === m
                ? 'bg-accent border-transparent text-white'
                : 'border-line bg-card text-fg'
            }`}
            onClick={() => onChange({ ...segment, mode: m })}
          >
            {t(`broadcast.seg.mode.${m}` as 'broadcast.seg.mode.all')}
          </button>
        ))}
      </div>
      {segment.mode === 'all' && (
        <p className="text-hint text-sm">{t('broadcast.seg.allHint')}</p>
      )}

      {segment.mode === 'filter' && (
        <div className="flex flex-col gap-3">
          <p className="text-hint text-sm">{t('broadcast.seg.language')}</p>
          <Chips
            items={LANGS}
            selected={segment.languages}
            onToggle={(v) => set({ languages: toggle(segment.languages, v) })}
          />
          <p className="text-hint text-sm">{t('broadcast.seg.plan')}</p>
          <Chips
            items={PLANS}
            selected={segment.plans}
            onToggle={(v) => set({ plans: toggle(segment.plans, v) })}
          />
          <p className="text-hint text-sm">{t('broadcast.seg.labels')}</p>
          <Chips
            items={LABELS}
            selected={segment.labels}
            onToggle={(v) => set({ labels: toggle(segment.labels, v) })}
          />
          <input
            className={INPUT}
            placeholder={t('broadcast.seg.sources')}
            value={segment.sources.join(', ')}
            onChange={(e) => set({ sources: parseTokens(e.target.value) })}
          />
          <div className="flex gap-2">
            <input
              className={INPUT}
              inputMode="numeric"
              placeholder={t('broadcast.seg.activeDays')}
              value={segment.active_days ?? ''}
              onChange={(e) =>
                set({
                  active_days: numberOrNull(e.target.value),
                  inactive_days: null,
                })
              }
            />
            <input
              className={INPUT}
              inputMode="numeric"
              placeholder={t('broadcast.seg.inactiveDays')}
              value={segment.inactive_days ?? ''}
              onChange={(e) =>
                set({
                  inactive_days: numberOrNull(e.target.value),
                  active_days: null,
                })
              }
            />
          </div>
          <select
            className={INPUT}
            value={segment.connected === null ? '' : String(segment.connected)}
            onChange={(e) =>
              set({
                connected:
                  e.target.value === '' ? null : e.target.value === 'true',
              })
            }
          >
            <option value="">{t('broadcast.seg.connAny')}</option>
            <option value="true">{t('broadcast.seg.connYes')}</option>
            <option value="false">{t('broadcast.seg.connNo')}</option>
          </select>
          <div className="flex gap-2">
            <input
              className={INPUT}
              inputMode="numeric"
              placeholder={t('broadcast.seg.prevId')}
              value={segment.prev?.id ?? ''}
              onChange={(e) => {
                const id = numberOrNull(e.target.value);
                set({
                  prev: id
                    ? { id, outcome: segment.prev?.outcome ?? 'sent' }
                    : null,
                });
              }}
            />
            <select
              className={INPUT}
              disabled={!segment.prev}
              value={segment.prev?.outcome ?? 'sent'}
              onChange={(e) =>
                segment.prev &&
                set({
                  prev: {
                    ...segment.prev,
                    outcome: e.target.value as PrevOutcome,
                  },
                })
              }
            >
              {OUTCOMES.map((o) => (
                <option key={o} value={o}>
                  {t(
                    `broadcast.seg.outcome.${o}` as 'broadcast.seg.outcome.sent',
                  )}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={segment.promo}
          onChange={(e) => onChange({ ...segment, promo: e.target.checked })}
        />
        {t('broadcast.seg.promo')}
      </label>

      <select
        className={INPUT}
        value={segment.sample_percent ?? ''}
        onChange={(e) =>
          onChange({ ...segment, sample_percent: numberOrNull(e.target.value) })
        }
      >
        {SAMPLES.map((s) => (
          <option key={s ?? 'all'} value={s ?? ''}>
            {s === null
              ? t('broadcast.seg.sampleAll')
              : t('broadcast.seg.sample', { n: s })}
          </option>
        ))}
      </select>

      {segment.mode !== 'all' && (
        <div className="flex flex-col gap-2">
          <p className="text-hint text-sm">
            {t('broadcast.seg.include', { n: segment.include.length })}
          </p>
          <textarea
            className={INPUT}
            rows={2}
            value={include}
            placeholder={t('broadcast.seg.usersPlaceholder')}
            onChange={(e) => setInclude(e.target.value)}
          />
          <button
            type="button"
            className={BTN}
            disabled={resolve.isPending}
            onClick={() => void addUsers('include', include)}
          >
            {t('broadcast.seg.addInclude')}
          </button>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <p className="text-hint text-sm">
          {t('broadcast.seg.exclude', { n: segment.exclude.length })}
        </p>
        <textarea
          className={INPUT}
          rows={2}
          value={exclude}
          placeholder={t('broadcast.seg.usersPlaceholder')}
          onChange={(e) => setExclude(e.target.value)}
        />
        <button
          type="button"
          className={BTN}
          disabled={resolve.isPending}
          onClick={() => void addUsers('exclude', exclude)}
        >
          {t('broadcast.seg.addExclude')}
        </button>
        {(segment.include.length > 0 || segment.exclude.length > 0) && (
          <button
            type="button"
            className={BTN}
            onClick={() => onChange({ ...segment, include: [], exclude: [] })}
          >
            {t('broadcast.seg.clearLists')}
          </button>
        )}
        {unknown.length > 0 && (
          <p className="text-sm text-red-500">
            {t('broadcast.seg.unknown', { v: unknown.slice(0, 20).join(', ') })}
          </p>
        )}
        {resolve.error != null && (
          <p className="text-sm text-red-500">
            {broadcastError(t, resolve.error)}
          </p>
        )}
      </div>

      <button
        type="button"
        className={BTN}
        disabled={preview.isPending}
        onClick={() => void refresh()}
      >
        {t('broadcast.seg.preview')}
      </button>
      {preview.error != null && (
        <p className="text-sm text-red-500">
          {broadcastError(t, preview.error)}
        </p>
      )}
      {info && (
        <div className={`${CARD} p-4 text-sm`}>
          <p className="text-fg font-medium">
            {t('broadcast.seg.count', { n: info.count })}
          </p>
          <p className="text-hint">
            {Object.entries(info.by_language)
              .map(([k, v]) => `${k} ${v}`)
              .join(' · ')}
          </p>
          <p className="text-hint">
            {Object.entries(info.by_plan)
              .map(([k, v]) => `${k} ${v}`)
              .join(' · ')}
          </p>
          <p className="text-hint">
            {t('broadcast.seg.excluded', {
              banned: info.auto_excluded.banned ?? 0,
              frozen: info.auto_excluded.frozen ?? 0,
              blocked: info.auto_excluded.blocked ?? 0,
              manual: info.manual_excluded,
              sampled: info.sampled_out,
            })}
          </p>
          {segment.promo && (
            <p className="text-hint">
              {t('broadcast.seg.promoExcluded', {
                opted_out: info.auto_excluded.opted_out ?? 0,
                no_consent: info.auto_excluded.no_consent ?? 0,
              })}
            </p>
          )}
          <button
            type="button"
            className={`${BTN} mt-2`}
            onClick={() => setShowList((v) => !v)}
          >
            {t('broadcast.seg.who')}
          </button>
        </div>
      )}
      {info && showList && savedId !== null && (
        <RecipientsList
          broadcastId={savedId}
          hidden={segment.exclude}
          onExclude={(id) =>
            onChange({
              ...segment,
              include: segment.include.filter((i) => i !== id),
              exclude: [...new Set([...segment.exclude, id])],
            })
          }
        />
      )}
    </div>
  );
}
