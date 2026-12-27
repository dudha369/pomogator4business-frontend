import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { KeywordsSection } from '@/features/watch/components/KeywordsSection';
import { PeopleSection } from '@/features/watch/components/PeopleSection';
import { PersonView } from '@/features/watch/components/PersonView';
import { useWatch } from '@/features/watch/hooks/useWatch';
import { useLocale } from '@/shared/i18n';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

const TABS = ['people', 'keywords'] as const;

export function WatchPage() {
  const { t } = useLocale();
  const state = useWatch();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<(typeof TABS)[number]>('people');

  if (state.isPending) {
    return <div className="page__status">{t('watch.loading')}</div>;
  }
  if (state.isError) {
    return (
      <ErrorState error={state.error} onRetry={() => void state.refetch()} />
    );
  }

  // открытый человек — в адресе: системное «назад» возвращает к списку
  const person = state.data.people.find(
    (item) => String(item.user_id) === params.get('person'),
  );

  return (
    <div className="page">
      <header className="page__header">
        <h1>{t('watch.title')}</h1>
      </header>
      {person ? (
        <PersonView
          onBack={() => setParams({})}
          person={person}
          userbot={state.data.userbot}
        />
      ) : (
        <>
          <div className="language-switch mb-3">
            {TABS.map((item) => (
              <button
                className={`language-switch__item ${tab === item ? 'language-switch__item--active' : ''}`}
                key={item}
                onClick={() => setTab(item)}
                type="button"
              >
                {t(item === 'people' ? 'watch.people' : 'watch.keywords')}
              </button>
            ))}
          </div>
          {tab === 'people' ? (
            <PeopleSection
              onOpen={(userId) => setParams({ person: String(userId) })}
              state={state.data}
            />
          ) : (
            <KeywordsSection state={state.data} />
          )}
        </>
      )}
    </div>
  );
}
