import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  banUser,
  saveNote,
  setLabel,
  freezeUser,
  unbanUser,
  unfreezeUser,
  userAction,
  warnUser,
} from '@/features/admin/api';
import { AuditList } from '@/features/admin/components/AuditList';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { UserPlanBlock } from '@/features/admin/components/UserPlanBlock';
import {
  BTN,
  BTN_ACCENT,
  BTN_DANGER,
  CARD,
  INPUT,
  ROW,
} from '@/features/admin/components/ui';
import {
  useAdminAction,
  useAdminMe,
  useUserCard,
} from '@/features/admin/hooks/useAdmin';
import { adminErrorKey, formatDate, untilFor, tk } from '@/features/admin/lib';
import type { BanDuration } from '@/features/admin/types';
import { ROUTES } from '@/shared/constants/routes';
import { useLocale } from '@/shared/i18n';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

const LABELS = ['vip', 'beta', 'suspicious', 'trusted'] as const;
const SIGNAL_KINDS = [
  'rate_limited',
  'cmd_burst',
  'mirror_attempt',
  'userbot_login',
  'archive_export',
  'rules_change',
] as const;
const DURATIONS: BanDuration[] = ['1h', '1d', '7d', 'perm'];

type Sheet = 'ban' | 'warn' | 'disconnect-userbot' | 'disconnect-mirror' | null;

export function AdminUserPage() {
  const { t } = useLocale();
  const id = Number(useParams().userId);
  const card = useUserCard(id);
  const me = useAdminMe();
  const perms = me.data?.permissions ?? [];

  const ban = useAdminAction(banUser);
  const unban = useAdminAction(unbanUser);
  const freeze = useAdminAction(freezeUser);
  const unfreeze = useAdminAction(unfreezeUser);
  const warn = useAdminAction(warnUser);
  const note = useAdminAction(saveNote);
  const label = useAdminAction(setLabel);
  const act = useAdminAction(userAction);

  const [sheet, setSheet] = useState<Sheet>(null);
  const [duration, setDuration] = useState<BanDuration>('1d');
  const [reason, setReason] = useState('');
  const [draft, setDraft] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState(false);

  if (card.isPending) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }
  if (card.isError) {
    return (
      <ErrorState error={card.error} onRetry={() => void card.refetch()} />
    );
  }
  const c = card.data;
  const activeBan = c.bans.find((b) => b.active);
  const target = c.role == null; // персонал банить нельзя
  const close = () => {
    setSheet(null);
    setReason('');
  };
  const done = { onSuccess: close };
  const trimmed = reason.trim() || null;

  const rows: [string, string][] = [
    [t('admin.card.firstSeen'), formatDate(c.first_seen)],
    [t('admin.card.lastSeen'), formatDate(c.last_seen)],
    [t('admin.card.source'), c.source ?? '—'],
    [t('admin.card.locale'), c.locale ?? '—'],
    [t('admin.card.plan'), c.plan.plan],
    [t('admin.card.active30'), String(c.active_days_30)],
    [
      t('admin.card.business'),
      c.connections.business
        ? c.connections.business.enabled
          ? '✓'
          : '✗'
        : '—',
    ],
    [t('admin.card.userbot'), c.connections.userbot?.status ?? '—'],
    [
      t('admin.card.mirror'),
      c.connections.mirror
        ? `${c.connections.mirror.running ? '✓' : '✗'} @${c.connections.mirror.username ?? ''}`
        : '—',
    ],
    [t('admin.card.alerts'), c.alerts.map((a) => a.code).join(', ') || '—'],
    [t('admin.card.warnings'), String(c.warnings.length)],
  ];

  return (
    <div className="page">
      <header className="page__header">
        <Link className="text-accent text-sm" to={`${ROUTES.admin}?tab=users`}>
          ‹ {t('admin.back')}
        </Link>
        <h1>
          {c.name ?? c.user_id}
          {c.username && ` @${c.username}`}
        </h1>
        <p className="text-hint text-sm">
          id {c.user_id}
          {c.role &&
            ` · ${t('admin.card.staff', { role: t(tk(`admin.staff.${c.role}`)) })}`}
        </p>
      </header>

      {activeBan && (
        <div className="mb-4 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          ⛔ {t('admin.card.banActive')}{' '}
          {activeBan.until
            ? t('admin.card.until', { date: formatDate(activeBan.until) })
            : t('admin.card.forever')}
          {activeBan.reason && ` — ${activeBan.reason}`}
        </div>
      )}

      {c.freeze && (
        <div className="mb-4 rounded-2xl border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-sm text-sky-500">
          🧊{' '}
          {t(c.freeze.auto ? 'admin.card.frozenAuto' : 'admin.card.frozen', {
            date: formatDate(c.freeze.until),
          })}
          {c.freeze.reason && ` — ${c.freeze.reason}`}
        </div>
      )}

      <div className={`${CARD} mb-4`}>
        {rows.map(([k, v]) => (
          <div className={ROW} key={k}>
            <span className="text-hint">{k}</span>
            <span className="text-fg text-right">{v}</span>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {perms.includes('warn') && target && (
          <button
            className={BTN}
            onClick={() => setSheet('warn')}
            type="button"
          >
            ⚠️ {t('admin.act.warn')}
          </button>
        )}
        {target && activeBan && perms.includes('unban') && (
          <button
            className={BTN}
            disabled={unban.isPending}
            onClick={() => unban.mutate(id)}
            type="button"
          >
            ✅ {t('admin.act.unban')}
          </button>
        )}
        {target && !c.freeze && perms.includes('freeze') && (
          <button
            className={BTN}
            disabled={freeze.isPending}
            onClick={() => freeze.mutate(id)}
            type="button"
          >
            🧊 {t('admin.act.freeze')}
          </button>
        )}
        {target && c.freeze && perms.includes('unfreeze') && (
          <button
            className={BTN}
            disabled={unfreeze.isPending}
            onClick={() => unfreeze.mutate(id)}
            type="button"
          >
            ✅ {t('admin.act.unfreeze')}
          </button>
        )}
        {target && !activeBan && perms.includes('ban') && (
          <button
            className={BTN_DANGER}
            onClick={() => setSheet('ban')}
            type="button"
          >
            ⛔ {t('admin.act.ban')}
          </button>
        )}
      </div>

      <h2 className="section__title">{t('admin.card.labels')}</h2>
      <div className="mb-4 flex flex-wrap gap-2">
        {LABELS.filter((l) => l !== 'trusted' || perms.includes('trust')).map(
          (l) => {
            const on = c.labels.includes(l);
            return (
              <button
                className={on ? BTN_ACCENT : BTN}
                key={l}
                onClick={() => label.mutate({ id, label: l, on: !on })}
                type="button"
              >
                {l}
              </button>
            );
          },
        )}
      </div>

      <h2 className="section__title">{t('admin.card.risk')}</h2>
      <div className={`${CARD} mb-4`}>
        <div className={ROW}>
          <span className="text-hint">{t('admin.card.riskScore')}</span>
          <span className="text-fg text-right">{c.security.score}</span>
        </div>
        {c.security.events.length === 0 && (
          <p className="text-hint px-4 py-3 text-sm">
            {t('admin.card.noSignals')}
          </p>
        )}
        {c.security.events.map((e) => (
          <div className={ROW} key={e.kind}>
            <span className="text-hint">
              {(SIGNAL_KINDS as readonly string[]).includes(e.kind)
                ? t(tk(`admin.signal.${e.kind}`))
                : e.kind}
            </span>
            <span className="text-fg text-right">
              × {e.count} · {e.weight}
            </span>
          </div>
        ))}
      </div>

      <h2 className="section__title">{t('admin.card.note')}</h2>
      <textarea
        className={`${INPUT} mb-2`}
        maxLength={500}
        onChange={(e) => setDraft(e.target.value)}
        rows={3}
        value={draft ?? c.note ?? ''}
      />
      <button
        className={`${BTN} mb-4`}
        disabled={draft == null || note.isPending}
        onClick={() =>
          note.mutate(
            { id, note: draft?.trim() || null },
            {
              onSuccess: () => {
                setDraft(null);
                setDoneMsg(true);
              },
            },
          )
        }
        type="button"
      >
        {t('admin.act.saveNote')}
      </button>
      {doneMsg && (
        <span className="text-hint ml-2 text-sm">{t('admin.act.done')}</span>
      )}

      <UserPlanBlock
        canGrant={perms.includes('refund')}
        canRevoke={perms.includes('plans_edit')}
        userId={id}
      />
      {perms.includes('connections') && (
        <div className="mb-4 flex flex-wrap gap-2">
          {c.connections.userbot && (
            <button
              className={BTN_DANGER}
              onClick={() => setSheet('disconnect-userbot')}
              type="button"
            >
              🔌 {t('admin.act.disconnectUserbot')}
            </button>
          )}
          {c.connections.mirror && (
            <button
              className={BTN_DANGER}
              onClick={() => setSheet('disconnect-mirror')}
              type="button"
            >
              🔌 {t('admin.act.disconnectMirror')}
            </button>
          )}
          <button
            className={BTN}
            onClick={() => act.mutate({ id, action: 'reset-alerts' })}
            type="button"
          >
            🧹 {t('admin.act.resetAlerts')}
          </button>
          <button
            className={BTN}
            onClick={() => act.mutate({ id, action: 'reset-counters' })}
            type="button"
          >
            ♻️ {t('admin.act.resetCounters')}
          </button>
        </div>
      )}
      {(label.isError ||
        unban.isError ||
        freeze.isError ||
        unfreeze.isError ||
        act.isError ||
        note.isError) && (
        <p className="mb-4 text-sm text-red-500">
          {t(
            adminErrorKey(
              label.error ??
                unban.error ??
                freeze.error ??
                unfreeze.error ??
                act.error ??
                note.error,
            ),
          )}
        </p>
      )}

      {c.bans.length > 0 && (
        <>
          <h2 className="section__title">{t('admin.card.bans')}</h2>
          <div className={`${CARD} mb-4`}>
            {c.bans.map((b) => (
              <div className="px-4 py-3 text-sm" key={b.id}>
                <span className="text-fg">
                  {b.active ? '⛔ ' : ''}
                  {formatDate(b.created_at)} ·{' '}
                  {b.until
                    ? t('admin.card.until', { date: formatDate(b.until) })
                    : t('admin.card.forever')}
                </span>
                <span className="text-hint block text-xs">
                  {b.reason ?? '—'} · {b.by}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="section__title">{t('admin.card.audit')}</h2>
      <AuditList rows={c.audit} />

      <ConfirmSheet
        error={ban.error}
        onClose={close}
        onConfirm={() =>
          ban.mutate(
            {
              id,
              reason: trimmed,
              until: untilFor(duration, (Date.now() / 1000) | 0),
            },
            done,
          )
        }
        open={sheet === 'ban'}
        pending={ban.isPending}
        text={t('admin.ban.effect')}
        title={t('admin.ban.title', { id })}
      >
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((d) => (
            <button
              className={d === duration ? BTN_ACCENT : BTN}
              key={d}
              onClick={() => setDuration(d)}
              type="button"
            >
              {t(tk(`admin.ban.d${d}`))}
            </button>
          ))}
        </div>
        <input
          className={INPUT}
          maxLength={500}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t('admin.ban.reason')}
          value={reason}
        />
        <p className="text-hint text-xs">{t('admin.ban.reasonHint')}</p>
      </ConfirmSheet>

      <ConfirmSheet
        error={warn.error}
        onClose={close}
        onConfirm={() => warn.mutate({ id, reason: trimmed }, done)}
        open={sheet === 'warn'}
        pending={warn.isPending}
        title={t('admin.warn.title')}
      >
        <input
          className={INPUT}
          maxLength={500}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t('admin.ban.reason')}
          value={reason}
        />
      </ConfirmSheet>

      <ConfirmSheet
        error={act.error}
        onClose={close}
        onConfirm={() =>
          act.mutate(
            {
              id,
              action:
                sheet === 'disconnect-mirror'
                  ? 'disconnect-mirror'
                  : 'disconnect-userbot',
            },
            done,
          )
        }
        open={sheet === 'disconnect-userbot' || sheet === 'disconnect-mirror'}
        pending={act.isPending}
        text={
          sheet === 'disconnect-mirror'
            ? t('admin.confirm.disconnectMirror')
            : t('admin.confirm.disconnectUserbot')
        }
        title={t('admin.card.audit')}
      />
    </div>
  );
}
