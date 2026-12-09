import { BTN, BTN_DANGER, INPUT } from '@/features/admin/components/ui';
import {
  MAX_BUTTONS,
  MAX_PER_ROW,
  MAX_ROWS,
  countButtons,
} from '@/features/broadcast/lib';
import {
  BUTTON_ACTIONS,
  BUTTON_STYLES,
  type ButtonKind,
  type ButtonRows,
  type ButtonSpec,
} from '@/features/broadcast/types';
import { useLocale } from '@/shared/i18n';

const KINDS: ButtonKind[] = ['url', 'web', 'cb'];

interface Props {
  rows: ButtonRows;
  onChange: (rows: ButtonRows) => void;
}

/** Ссылки, страницы мини-приложения и callback-кнопки с фиксированным набором действий. */
export function ButtonsEditor({ rows, onChange }: Props) {
  const { t } = useLocale();
  const total = countButtons(rows);

  const patch = (r: number, c: number, next: ButtonSpec) =>
    onChange(
      rows.map((row, i) =>
        i === r ? row.map((b, j) => (j === c ? next : b)) : row,
      ),
    );
  const remove = (r: number, c: number) =>
    onChange(
      rows
        .map((row, i) => (i === r ? row.filter((_, j) => j !== c) : row))
        .filter((row) => row.length > 0),
    );
  const blank: ButtonSpec = { text: '', kind: 'url', url: 'https://' };

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row, r) => (
        <div key={r} className="flex flex-col gap-2">
          {row.map((b, c) => (
            <div
              key={c}
              className="border-line bg-card flex flex-col gap-2 rounded-2xl border p-3"
            >
              <div className="flex gap-2">
                <input
                  className={INPUT}
                  value={b.text}
                  maxLength={40}
                  placeholder={t('broadcast.btn.text')}
                  onChange={(e) => patch(r, c, { ...b, text: e.target.value })}
                />
                <button
                  type="button"
                  className={BTN_DANGER}
                  aria-label={t('broadcast.remove')}
                  onClick={() => remove(r, c)}
                >
                  ✕
                </button>
              </div>
              <div className="flex gap-2">
                <select
                  className={INPUT}
                  value={b.kind}
                  onChange={(e) => {
                    const kind = e.target.value as ButtonKind;
                    patch(r, c, {
                      text: b.text,
                      style: b.style,
                      kind,
                      ...(kind === 'url' && { url: 'https://' }),
                      ...(kind === 'web' && { route: '/plan' }),
                      ...(kind === 'cb' && { action: 'ack' as const }),
                    });
                  }}
                >
                  {KINDS.map((k) => (
                    <option key={k} value={k}>
                      {t(`broadcast.btn.kind.${k}` as 'broadcast.btn.kind.url')}
                    </option>
                  ))}
                </select>
                <select
                  className={INPUT}
                  value={b.style ?? ''}
                  onChange={(e) =>
                    patch(r, c, {
                      ...b,
                      style: (e.target.value ||
                        undefined) as ButtonSpec['style'],
                    })
                  }
                >
                  <option value="">{t('broadcast.btn.style.none')}</option>
                  {BUTTON_STYLES.map((s) => (
                    <option key={s} value={s}>
                      {t(
                        `broadcast.btn.style.${s}` as 'broadcast.btn.style.none',
                      )}
                    </option>
                  ))}
                </select>
              </div>
              {b.kind === 'url' && (
                <input
                  className={INPUT}
                  value={b.url ?? ''}
                  placeholder="https://"
                  onChange={(e) => patch(r, c, { ...b, url: e.target.value })}
                />
              )}
              {b.kind === 'web' && (
                <input
                  className={INPUT}
                  value={b.route ?? ''}
                  placeholder="/plan"
                  onChange={(e) => patch(r, c, { ...b, route: e.target.value })}
                />
              )}
              {b.kind === 'cb' && (
                <div className="flex flex-col gap-2">
                  <select
                    className={INPUT}
                    value={b.action ?? 'ack'}
                    onChange={(e) =>
                      patch(r, c, {
                        ...b,
                        action: e.target.value as ButtonSpec['action'],
                      })
                    }
                  >
                    {BUTTON_ACTIONS.map((a) => (
                      <option key={a} value={a}>
                        {t(
                          `broadcast.btn.action.${a}` as 'broadcast.btn.action.ack',
                        )}
                      </option>
                    ))}
                  </select>
                  <input
                    className={INPUT}
                    value={b.reply ?? ''}
                    maxLength={150}
                    placeholder={t('broadcast.btn.reply')}
                    onChange={(e) =>
                      patch(r, c, { ...b, reply: e.target.value || undefined })
                    }
                  />
                </div>
              )}
            </div>
          ))}
          {row.length < MAX_PER_ROW && total < MAX_BUTTONS && (
            <button
              type="button"
              className={BTN}
              onClick={() =>
                onChange(rows.map((x, i) => (i === r ? [...x, blank] : x)))
              }
            >
              {t('broadcast.btn.addInRow')}
            </button>
          )}
        </div>
      ))}
      {rows.length < MAX_ROWS && total < MAX_BUTTONS && (
        <button
          type="button"
          className={BTN}
          onClick={() => onChange([...rows, [blank]])}
        >
          {t('broadcast.btn.addRow')}
        </button>
      )}
    </div>
  );
}
