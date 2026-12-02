import { useState } from 'react';

import { putAdmin, removeAdmin } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { BTN, BTN_DANGER, CARD, INPUT } from '@/features/admin/components/ui';
import { useAdminAction, useAdmins } from '@/features/admin/hooks/useAdmin';
import { tk } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';

type Pending =
  | { kind: 'set'; id: number; role: 'admin' | 'support' }
  | { kind: 'remove'; id: number };

export function StaffTab({ canManage }: { canManage: boolean }) {
  const { t } = useLocale();
  const admins = useAdmins();
  const setRole = useAdminAction(putAdmin);
  const remove = useAdminAction(removeAdmin);
  const [id, setId] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const action = pending?.kind === 'set' ? setRole : remove;

  function run() {
    if (!pending) return;
    const done = { onSuccess: () => setPending(null) };
    if (pending.kind === 'set') {
      setRole.mutate({ id: pending.id, role: pending.role }, done);
    } else {
      remove.mutate(pending.id, done);
    }
  }

  return (
    <>
      <div className={CARD}>
        {(admins.data ?? []).map((a) => (
          <div
            className="flex items-center justify-between gap-3 px-4 py-3"
            key={a.user_id}
          >
            <span className="min-w-0">
              <span className="text-fg block truncate">
                {a.name ?? a.user_id}
                {a.username && ` @${a.username}`}
              </span>
              <span className="text-hint text-xs">
                {a.user_id} · {t(tk(`admin.staff.${a.role}`))}
              </span>
            </span>
            {canManage && a.role !== 'root' && (
              <button
                className={BTN_DANGER}
                onClick={() => setPending({ kind: 'remove', id: a.user_id })}
                type="button"
              >
                ✖
              </button>
            )}
          </div>
        ))}
      </div>
      {canManage && (
        <div className="mt-4 flex flex-col gap-2">
          <label className="text-hint text-xs">
            {t('admin.staff.add')}
            <input
              className={INPUT}
              inputMode="numeric"
              onChange={(e) => setId(e.target.value.replace(/\D/g, ''))}
              placeholder={t('admin.staff.id')}
              value={id}
            />
          </label>
          <div className="flex gap-2">
            {(['admin', 'support'] as const).map((role) => (
              <button
                className={BTN}
                disabled={!id}
                key={role}
                onClick={() =>
                  setPending({ kind: 'set', id: Number(id), role })
                }
                type="button"
              >
                + {t(tk(`admin.staff.${role}`))}
              </button>
            ))}
          </div>
        </div>
      )}
      <ConfirmSheet
        error={action.error}
        onClose={() => setPending(null)}
        onConfirm={run}
        open={pending != null}
        pending={action.isPending}
        text={
          pending?.kind === 'set'
            ? t('admin.staff.confirmSet', {
                id: pending.id,
                role: t(tk(`admin.staff.${pending.role}`)),
              })
            : pending
              ? t('admin.staff.confirmRemove', { id: pending.id })
              : ''
        }
        title={t('admin.tab.staff')}
      />
    </>
  );
}
