import { useState } from 'react';

import { BTN, BTN_ACCENT, CARD, ROW } from '@/features/admin/components/ui';
import { tk } from '@/features/admin/lib';
import { fetchBroadcast } from '@/features/broadcast/api';
import { AnnouncementBlock } from '@/features/broadcast/components/AnnouncementBlock';
import { BroadcastCard } from '@/features/broadcast/components/BroadcastCard';
import { BroadcastEditor } from '@/features/broadcast/components/BroadcastEditor';
import { useBroadcasts } from '@/features/broadcast/hooks';
import { emptyDraft, toDraft } from '@/features/broadcast/lib';
import type { Draft } from '@/features/broadcast/types';
import { useLocale } from '@/shared/i18n';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

type View =
  | { kind: 'list' }
  | { kind: 'card'; id: number }
  | { kind: 'edit'; draft: Draft };

/** Рассылки: список, карточка с отчётом, редактор; объявление — отдельным блоком. */
export function BroadcastsTab({ canEdit }: { canEdit: boolean }) {
  const { t } = useLocale();
  const { data, error, refetch } = useBroadcasts();
  const [view, setView] = useState<View>({ kind: 'list' });
  const back = () => setView({ kind: 'list' });

  if (view.kind === 'edit') {
    return (
      <BroadcastEditor
        initial={view.draft}
        onClose={back}
        onOpen={(id) => setView({ kind: 'card', id })}
      />
    );
  }
  if (view.kind === 'card') {
    return (
      <BroadcastCard
        id={view.id}
        canEdit={canEdit}
        onBack={back}
        onEdit={(id) =>
          void fetchBroadcast(id).then((d) =>
            setView({ kind: 'edit', draft: toDraft(d) }),
          )
        }
      />
    );
  }
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;

  return (
    <div className="flex flex-col gap-4">
      {canEdit && (
        <div className="flex gap-2">
          <button
            type="button"
            className={BTN_ACCENT}
            onClick={() =>
              setView({ kind: 'edit', draft: emptyDraft('classic') })
            }
          >
            + {t('broadcast.new')}
          </button>
          <button
            type="button"
            className={BTN}
            onClick={() => setView({ kind: 'edit', draft: emptyDraft('rich') })}
          >
            + Rich
          </button>
        </div>
      )}
      <div className={CARD}>
        {(data ?? []).map((b) => (
          <button
            key={b.id}
            type="button"
            className={`${ROW} w-full text-left`}
            onClick={() => setView({ kind: 'card', id: b.id })}
          >
            <span className="text-fg min-w-0 truncate">
              {b.dry_run ? '🧪 ' : ''}#{b.id} {b.title || '—'}
            </span>
            <span className="text-hint shrink-0 text-sm">
              {t(tk(`broadcast.status.${b.status}`))} · {b.sent}/{b.total}
            </span>
          </button>
        ))}
        {data?.length === 0 && (
          <p className="text-hint px-4 py-3 text-sm">{t('broadcast.empty')}</p>
        )}
      </div>
      <AnnouncementBlock canEdit={canEdit} />
    </div>
  );
}
