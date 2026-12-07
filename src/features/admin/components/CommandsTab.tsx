import { useState } from 'react';

import { putCommand } from '@/features/admin/api';
import { ConfirmSheet } from '@/features/admin/components/ConfirmSheet';
import { BTN, CARD, INPUT, ROW } from '@/features/admin/components/ui';
import { useAdminAction, useCommands } from '@/features/admin/hooks/useAdmin';
import type { CommandRow } from '@/features/admin/types';
import { useLocale } from '@/shared/i18n';

const LANGS = ['ru', 'en', 'uk'] as const;

/** Скрыть, выключить для всех (с причиной), пометка и описание модулей команд. */
export function CommandsTab({ canEdit }: { canEdit: boolean }) {
  const { t } = useLocale();
  const query = useCommands();
  const action = useAdminAction(putCommand);
  const [edit, setEdit] = useState<CommandRow | null>(null);
  if (!query.data) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }

  function apply() {
    if (!edit) return;
    action.mutate(
      {
        module: edit.module,
        body: {
          hidden: edit.hidden,
          disabled: edit.disabled,
          reason: edit.disabled ? edit.reason : null,
          badge: edit.badge,
          description: edit.description,
          confirm: edit.disabled,
        },
      },
      { onSuccess: () => setEdit(null) },
    );
  }

  return (
    <>
      <div className={CARD}>
        {query.data.map((c) => (
          <button
            className={`${ROW} w-full text-left`}
            disabled={!canEdit}
            key={c.module}
            onClick={() => setEdit(c)}
            type="button"
          >
            <span className="text-fg">{c.module}</span>
            <span className="text-hint text-sm">
              {c.hidden ? '🙈 ' : ''}
              {c.disabled ? '⛔ ' : ''}
              {c.badge ?? ''}
            </span>
          </button>
        ))}
      </div>
      <ConfirmSheet
        confirmLabel={t('admin.save')}
        error={action.error}
        onClose={() => setEdit(null)}
        onConfirm={apply}
        open={edit != null}
        pending={action.isPending}
        text={edit?.disabled ? t('adminOps.cmd.disableWarn') : undefined}
        title={edit?.module ?? ''}
      >
        {edit && (
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2">
              <input
                checked={edit.hidden}
                onChange={(e) => setEdit({ ...edit, hidden: e.target.checked })}
                type="checkbox"
              />
              {t('adminOps.cmd.hidden')}
            </label>
            <label className="flex items-center gap-2">
              <input
                checked={edit.disabled}
                onChange={(e) =>
                  setEdit({ ...edit, disabled: e.target.checked })
                }
                type="checkbox"
              />
              {t('adminOps.cmd.disabled')}
            </label>
            {edit.disabled && (
              <input
                className={INPUT}
                maxLength={200}
                onChange={(e) => setEdit({ ...edit, reason: e.target.value })}
                placeholder={t('adminOps.cmd.reason')}
                value={edit.reason ?? ''}
              />
            )}
            <select
              className={INPUT}
              onChange={(e) =>
                setEdit({
                  ...edit,
                  badge: (e.target.value || null) as CommandRow['badge'],
                })
              }
              value={edit.badge ?? ''}
            >
              <option value="">{t('adminOps.cmd.noBadge')}</option>
              <option value="new">new</option>
              <option value="beta">beta</option>
            </select>
            {LANGS.map((l) => (
              <input
                className={INPUT}
                key={l}
                maxLength={200}
                onChange={(e) =>
                  setEdit({
                    ...edit,
                    description: { ...edit.description, [l]: e.target.value },
                  })
                }
                placeholder={`${t('adminOps.cmd.description')} (${l})`}
                value={edit.description[l] ?? ''}
              />
            ))}
            <button
              className={BTN}
              onClick={() =>
                setEdit({
                  ...edit,
                  hidden: false,
                  disabled: false,
                  reason: null,
                  badge: null,
                  description: {},
                })
              }
              type="button"
            >
              {t('adminOps.cmd.clear')}
            </button>
          </div>
        )}
      </ConfirmSheet>
    </>
  );
}
