import { useState } from 'react';

import { BTN, CARD, ROW } from '@/features/admin/components/ui';
import { useRecipients } from '@/features/broadcast/hooks';
import { useLocale } from '@/shared/i18n';

const PAGE = 50;

interface Props {
  broadcastId: number;
  /** Уже исключённые вручную: список с сервера отстаёт от несохранённых правок. */
  hidden: number[];
  /** Убрать человека из получателей (попадает в «исключить»). */
  onExclude: (userId: number) => void;
}

/** Постраничный список «Кто получит»: метаданные, можно убрать любого. */
export function RecipientsList({ broadcastId, hidden, onExclude }: Props) {
  const { t } = useLocale();
  const [offset, setOffset] = useState(0);
  const { data, isFetching } = useRecipients(broadcastId, offset);
  const rows = (data ?? []).filter((r) => !hidden.includes(r.user_id));
  return (
    <div className="flex flex-col gap-2">
      <div className={CARD}>
        {rows.map((r) => (
          <div key={r.user_id} className={ROW}>
            <span className="text-fg min-w-0 truncate text-sm">
              <code>{r.user_id}</code>{' '}
              {r.username ? `@${r.username}` : (r.name ?? '—')} · {r.language}
            </span>
            <button
              type="button"
              className={BTN}
              onClick={() => onExclude(r.user_id)}
            >
              {t('broadcast.exclude')}
            </button>
          </div>
        ))}
        {rows.length === 0 && !isFetching && (
          <p className="text-hint px-4 py-3 text-sm">
            {t('broadcast.noRecipients')}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className={BTN}
          disabled={offset === 0}
          onClick={() => setOffset(Math.max(0, offset - PAGE))}
        >
          ‹
        </button>
        <button
          type="button"
          className={BTN}
          disabled={rows.length < PAGE}
          onClick={() => setOffset(offset + PAGE)}
        >
          ›
        </button>
      </div>
    </div>
  );
}
