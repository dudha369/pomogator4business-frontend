import { ChevronRight, TriangleAlert, UserPlus } from 'lucide-react';
import { useState } from 'react';

import type { WatchState } from '@/features/watch/api';
import { CARD, ROW } from '@/features/watch/components/styles';
import { useAddPerson, useCandidates } from '@/features/watch/hooks/useWatch';
import { pageOf, timeAgo } from '@/features/watch/lib';
import { useLocale } from '@/shared/i18n';
import { Pager } from '@/shared/ui/Pager';

const PAGE = 8;

interface Props {
  state: WatchState;
  onOpen: (userId: number) => void;
}

export function PeopleSection({ state, onOpen }: Props) {
  const { t, locale } = useLocale();
  const [adding, setAdding] = useState(false);
  const [page, setPage] = useState(0);
  const [candidatePage, setCandidatePage] = useState(0);
  const candidates = useCandidates(adding);
  const add = useAddPerson();
  const full = state.limit !== null && state.people.length >= state.limit;
  const people = pageOf(state.people, page, PAGE);
  const found = pageOf(candidates.data ?? [], candidatePage, PAGE);

  return (
    <section>
      <p className="section__hint mb-3">{t('watch.peopleHint')}</p>
      <p className="section__hint mb-3">
        {t('watch.interval')} {state.interval_minutes} {t('watch.minutes')}
      </p>
      {people.shown.length > 0 && (
        <div className={CARD}>
          {people.shown.map((person) => (
            <button
              className={`${ROW} w-full text-left`}
              key={person.user_id}
              onClick={() => onOpen(person.user_id)}
              type="button"
            >
              <span className="min-w-0">
                <span className="text-fg block truncate">
                  {person.name ?? t('watch.pending')}
                </span>
                <span
                  className={`flex items-center gap-1 text-xs ${person.error ? 'text-destructive' : 'text-hint'}`}
                >
                  {person.error && <TriangleAlert size={12} />}
                  {person.paused
                    ? t('watch.paused')
                    : person.error
                      ? t('watch.failed')
                      : person.checked_at
                        ? `${t('watch.checked')} ${timeAgo(person.checked_at, locale)}`
                        : t('watch.pending')}
                </span>
              </span>
              <ChevronRight className="text-hint shrink-0" size={18} />
            </button>
          ))}
        </div>
      )}
      <Pager onChange={setPage} page={people.page} pages={people.pages} />

      {full ? (
        <p className="section__hint mt-3">
          {t('watch.limit')} {state.limit}
        </p>
      ) : (
        <button
          className="text-accent mt-3 flex items-center gap-2 text-sm"
          onClick={() => setAdding(!adding)}
          type="button"
        >
          <UserPlus size={16} />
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
          {found.shown.map((person) => (
            <button
              className={`${ROW} text-fg w-full text-left`}
              disabled={add.isPending}
              key={person.user_id}
              onClick={() => add.mutate(person.user_id)}
              type="button"
            >
              <span className="min-w-0 truncate">{person.name}</span>
              <UserPlus className="text-accent shrink-0" size={16} />
            </button>
          ))}
        </div>
      )}
      {adding && !full && (
        <Pager
          onChange={setCandidatePage}
          page={found.page}
          pages={found.pages}
        />
      )}
      {add.isError && (
        <p className="prefix-editor__error">{t('watch.saveError')}</p>
      )}
    </section>
  );
}
