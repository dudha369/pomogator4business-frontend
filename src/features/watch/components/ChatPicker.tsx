import { useState } from 'react';

import { useUserbotDialogs } from '@/features/archive/hooks/useArchiveRules';
import { CARD, INPUT, ROW } from '@/features/watch/components/styles';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useLocale } from '@/shared/i18n';

interface Props {
  taken: number[];
  onPick: (chat: { id: number; title: string }) => void;
}

/** Группы и каналы из диалогов юзербота. */
export function ChatPicker({ taken, onPick }: Props) {
  const { t } = useLocale();
  const [query, setQuery] = useState('');
  const dialogs = useUserbotDialogs(useDebouncedValue(query, 300), null);
  const chats = dialogs.data?.filter(
    (chat) => chat.kind !== 'private' && !taken.includes(chat.id),
  );

  return (
    <div className="mt-3">
      <div className="mb-2 flex">
        <input
          className={INPUT}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('watch.searchChat')}
          value={query}
        />
      </div>
      {dialogs.isPending && (
        <p className="text-hint text-sm">{t('watch.loading')}</p>
      )}
      {dialogs.isError && (
        <p className="prefix-editor__error">{t('watch.needUserbot')}</p>
      )}
      {chats && chats.length > 0 && (
        <div className={CARD}>
          {chats.map((chat) => (
            <button
              className={`${ROW} text-fg w-full text-left`}
              key={chat.id}
              onClick={() =>
                onPick({ id: chat.id, title: chat.title.slice(0, 256) })
              }
              type="button"
            >
              <span className="min-w-0 truncate">{chat.title}</span>
              <span className="text-accent">+</span>
            </button>
          ))}
        </div>
      )}
      {dialogs.hasNextPage && (
        <button
          className="text-accent mt-2 text-sm"
          onClick={() => void dialogs.fetchNextPage()}
          type="button"
        >
          {t('watch.more')}
        </button>
      )}
    </div>
  );
}
