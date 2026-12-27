import { useState } from 'react';

import type { WatchState } from '@/features/watch/api';
import { ChatPicker } from '@/features/watch/components/ChatPicker';
import { CARD, INPUT, ROW } from '@/features/watch/components/styles';
import { useSaveKeywords } from '@/features/watch/hooks/useWatch';
import { pageOf } from '@/features/watch/lib';
import { useLocale } from '@/shared/i18n';
import { Pager } from '@/shared/ui/Pager';

export function KeywordsSection({ state }: { state: WatchState }) {
  const { t } = useLocale();
  const [word, setWord] = useState('');
  const [picking, setPicking] = useState(false);
  const [page, setPage] = useState(0);
  const save = useSaveKeywords();
  const keywords = state.keywords;
  const selected = keywords.mode === 'selected';
  const key = selected ? 'include' : 'exclude';
  const chats = keywords[key];
  const words = pageOf(keywords.words, page, 12);

  const addWord = () => {
    if (!word.trim()) return;
    save.mutate({ ...keywords, words: [...keywords.words, word] });
    setWord('');
  };

  return (
    <section>
      <p className="section__hint mb-3">{t('watch.keywordsHint')}</p>
      {!state.userbot && (
        <p className="text-destructive mb-3 text-sm">
          {t('watch.needUserbot')}
        </p>
      )}
      <div className="mb-3 flex gap-2">
        <input
          className={INPUT}
          maxLength={64}
          onChange={(event) => setWord(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && addWord()}
          placeholder={t('watch.wordPlaceholder')}
          value={word}
        />
        <button className="text-accent px-2" onClick={addWord} type="button">
          {t('watch.addWord')}
        </button>
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        {words.shown.map((item) => (
          <button
            aria-label={`${t('watch.remove')}: ${item}`}
            className="border-line bg-card text-fg rounded-full border px-3 py-1 text-sm"
            key={item}
            onClick={() =>
              save.mutate({
                ...keywords,
                words: keywords.words.filter((other) => other !== item),
              })
            }
            type="button"
          >
            {item} ×
          </button>
        ))}
      </div>

      <Pager onChange={setPage} page={words.page} pages={words.pages} />

      <div className="language-switch">
        {(['all', 'selected'] as const).map((mode) => (
          <button
            className={`language-switch__item ${keywords.mode === mode ? 'language-switch__item--active' : ''}`}
            key={mode}
            onClick={() => save.mutate({ ...keywords, mode })}
            type="button"
          >
            {t(mode === 'all' ? 'watch.modeAll' : 'watch.modeSelected')}
          </button>
        ))}
      </div>
      <p className="section__hint">
        {t(selected ? 'watch.includeHint' : 'watch.excludeHint')}
      </p>
      {chats.length > 0 && (
        <div className={`${CARD} mt-2`}>
          {chats.map((chat) => (
            <div className={ROW} key={chat.id}>
              <span className="text-fg min-w-0 truncate">{chat.title}</span>
              <button
                className="text-destructive text-sm"
                onClick={() =>
                  save.mutate({
                    ...keywords,
                    [key]: chats.filter((other) => other.id !== chat.id),
                  })
                }
                type="button"
              >
                {t('watch.remove')}
              </button>
            </div>
          ))}
        </div>
      )}
      {state.userbot && (
        <button
          className="text-accent mt-3 text-sm"
          onClick={() => setPicking(!picking)}
          type="button"
        >
          {t(picking ? 'watch.close' : 'watch.addChat')}
        </button>
      )}
      {picking && (
        <ChatPicker
          taken={chats.map((chat) => chat.id)}
          onPick={(chat) =>
            save.mutate({ ...keywords, [key]: [...chats, chat] })
          }
        />
      )}
      {save.isError && (
        <p className="prefix-editor__error">{t('watch.saveError')}</p>
      )}
    </section>
  );
}
