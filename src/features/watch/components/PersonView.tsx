import { ArrowLeft, RefreshCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import type { WatchState } from '@/features/watch/api';
import { ProfileDetails } from '@/features/watch/components/ProfileDetails';
import { CARD, ROW } from '@/features/watch/components/styles';
import {
  useCheckNow,
  useRemovePerson,
  useSetStories,
} from '@/features/watch/hooks/useWatch';
import { timeAgo } from '@/features/watch/lib';
import { useLocale, type TranslationKey } from '@/shared/i18n';
import { Switch } from '@/shared/ui/Switch';
import { ROUTES } from '@/shared/constants/routes';

interface Props {
  person: WatchState['people'][number];
  userbot: boolean;
  onBack: () => void;
}

export function PersonView({ person, userbot, onBack }: Props) {
  const { t, locale } = useLocale();
  const [confirming, setConfirming] = useState(false);
  const check = useCheckNow(person.user_id);
  const remove = useRemovePerson();
  const stories = useSetStories();
  const result = check.data?.result;

  return (
    <section>
      <button
        className="text-accent mb-3 flex items-center gap-1 text-sm"
        onClick={onBack}
        type="button"
      >
        <ArrowLeft size={16} />
        {t('watch.back')}
      </button>
      <h2 className="text-fg text-lg font-semibold break-words">
        {person.name ?? t('watch.pending')}
      </h2>
      {person.username && (
        <a
          className="text-link text-sm"
          href={`https://t.me/${person.username}`}
          rel="noreferrer"
          target="_blank"
        >
          @{person.username}
        </a>
      )}

      <div className={`${CARD} my-3`}>
        <div className="px-4 py-3 text-sm">
          <p className="text-hint">
            {person.checked_at
              ? `${t('watch.checked')} ${timeAgo(person.checked_at, locale)}`
              : t('watch.pending')}
          </p>
          {person.error && (
            <p className="text-destructive mt-1 break-words">
              {t('watch.failed')}: {person.error}
            </p>
          )}
          {person.missed.length > 0 && (
            <p className="text-destructive mt-1">
              {t('watch.missed')}:{' '}
              {person.missed
                .map((part) => t(`watch.part.${part}` as TranslationKey))
                .join(', ')}
            </p>
          )}
        </div>
        <button
          className={`${ROW} text-accent w-full justify-start text-sm`}
          disabled={check.isPending}
          onClick={() => check.mutate()}
          type="button"
        >
          <RefreshCw
            className={check.isPending ? 'animate-spin' : ''}
            size={16}
          />
          <span className="flex-1 text-left">
            {t(check.isPending ? 'watch.checking' : 'watch.checkNow')}
          </span>
        </button>
        {result && result !== 'ok' && (
          <p className="text-hint px-4 py-2 text-xs">
            {t(`watch.check.${result}` as TranslationKey)}
          </p>
        )}
        <div className={ROW}>
          <span className="text-fg text-sm">{t('watch.stories')}</span>
          <Switch
            checked={person.stories}
            disabled={!userbot}
            onChange={(enabled) =>
              stories.mutate({ userId: person.user_id, enabled })
            }
          />
        </div>
        {!userbot && (
          <div className="px-4 py-3 text-sm">
            <p className="text-hint">{t('watch.storiesNeed')}</p>
            <Link className="text-accent" to={ROUTES.userbot}>
              {t('watch.connectUserbot')}
            </Link>
          </div>
        )}
      </div>

      <ProfileDetails userId={person.user_id} />

      {confirming ? (
        <div className="mt-4 text-sm">
          <p className="text-hint mb-2">{t('watch.confirmRemove')}</p>
          <button
            className="text-destructive mr-6"
            onClick={() => remove.mutate(person.user_id, { onSuccess: onBack })}
            type="button"
          >
            {t('watch.confirmYes')}
          </button>
          <button
            className="text-accent"
            onClick={() => setConfirming(false)}
            type="button"
          >
            {t('watch.cancel')}
          </button>
        </div>
      ) : (
        <button
          className="text-destructive mt-4 flex items-center gap-2 text-sm"
          onClick={() => setConfirming(true)}
          type="button"
        >
          <Trash2 size={16} />
          {t('watch.remove')}
        </button>
      )}
      {(remove.isError || stories.isError || check.isError) && (
        <p className="prefix-editor__error">{t('watch.saveError')}</p>
      )}
    </section>
  );
}
