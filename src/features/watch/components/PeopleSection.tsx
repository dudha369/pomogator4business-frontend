import { useState } from 'react';

import type { WatchState } from '@/features/watch/api';
import { ProfileDetails } from '@/features/watch/components/ProfileDetails';
import { CARD, ROW } from '@/features/watch/components/styles';
import {
  useAddPerson,
  useCandidates,
  useRemovePerson,
  useSetStories,
} from '@/features/watch/hooks/useWatch';
import { useLocale } from '@/shared/i18n';
import { Section } from '@/shared/ui/Section';
import { Switch } from '@/shared/ui/Switch';

export function PeopleSection({ state }: { state: WatchState }) {
  const { t } = useLocale();
  const [opened, setOpened] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const candidates = useCandidates(adding);
  const add = useAddPerson();
  const remove = useRemovePerson();
  const stories = useSetStories();
  const full = state.limit !== null && state.people.length >= state.limit;

  return (
    <Section title={t('watch.people')}>
      <p className="section__hint mb-3">{t('watch.peopleHint')}</p>
      {state.people.length > 0 && (
        <div className={`${CARD} mb-3`}>
          {state.people.map((person) => (
            <div className="px-4 py-3" key={person.user_id}>
              <button
                aria-expanded={opened === person.user_id}
                className="text-fg w-full text-left"
                onClick={() =>
                  setOpened(opened === person.user_id ? null : person.user_id)
                }
                type="button"
              >
                {person.name ?? t('watch.pending')}
                {person.username && (
                  <span className="text-hint"> @{person.username}</span>
                )}
              </button>
              {opened === person.user_id && (
                <div className="mt-3">
                  <ProfileDetails userId={person.user_id} />
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-fg text-sm">
                      {t('watch.stories')}
                    </span>
                    <Switch
                      checked={person.stories}
                      disabled={!state.userbot}
                      onChange={(enabled) =>
                        stories.mutate({ userId: person.user_id, enabled })
                      }
                    />
                  </div>
                  <button
                    className="text-destructive mt-3 text-sm"
                    onClick={() => remove.mutate(person.user_id)}
                    type="button"
                  >
                    {t('watch.remove')}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {full ? (
        <p className="section__hint">
          {t('watch.limit')} {state.limit}
        </p>
      ) : (
        <button
          className="text-accent text-sm"
          onClick={() => setAdding(!adding)}
          type="button"
        >
          {t(adding ? 'watch.close' : 'watch.add')}
        </button>
      )}
      {adding && !full && (
        <div className={`${CARD} mt-3`}>
          {candidates.isPending && (
            <p className="text-hint px-4 py-3 text-sm">{t('watch.loading')}</p>
          )}
          {candidates.data?.length === 0 && (
            <p className="text-hint px-4 py-3 text-sm">
              {t('watch.noCandidates')}
            </p>
          )}
          {candidates.data?.map((person) => (
            <button
              className={`${ROW} text-fg w-full text-left`}
              disabled={add.isPending}
              key={person.user_id}
              onClick={() => add.mutate(person.user_id)}
              type="button"
            >
              <span>{person.name}</span>
              <span className="text-accent">+</span>
            </button>
          ))}
        </div>
      )}
      {(add.isError || remove.isError || stories.isError) && (
        <p className="prefix-editor__error">{t('watch.saveError')}</p>
      )}
    </Section>
  );
}
