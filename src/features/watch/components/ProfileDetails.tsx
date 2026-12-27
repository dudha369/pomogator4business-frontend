import { useState } from 'react';

import { CARD } from '@/features/watch/components/styles';
import { useProfile } from '@/features/watch/hooks/useWatch';
import { pageOf } from '@/features/watch/lib';
import { useLocale, type TranslationKey } from '@/shared/i18n';
import { Pager } from '@/shared/ui/Pager';

const PAGE = 8;

export function ProfileDetails({ userId }: { userId: number }) {
  const { t } = useLocale();
  const profile = useProfile(userId);
  const [giftPage, setGiftPage] = useState(0);
  const [changePage, setChangePage] = useState(0);

  if (!profile.data) {
    return <p className="text-hint text-sm">{t('watch.loading')}</p>;
  }
  const { bio, birthday, gift_total, collections, music } = profile.data;
  const gifts = pageOf(profile.data.gifts, giftPage, PAGE);
  const changes = pageOf(profile.data.changes, changePage, PAGE);
  const facts: [TranslationKey, string | null][] = [
    ['watch.field.bio', bio],
    ['watch.field.birthday', birthday],
    [
      'watch.field.collections',
      Object.entries(collections)
        .map(([title, count]) => `${title} (${count})`)
        .join(', '),
    ],
    ['watch.music', music.join(', ')],
  ];

  return (
    <div className="text-sm break-words">
      {facts.map(
        ([key, value]) =>
          value && (
            <p className="text-fg mb-1" key={key}>
              <span className="text-hint">{t(key)}: </span>
              {value}
            </p>
          ),
      )}

      {gifts.shown.length > 0 && (
        <>
          <h3 className="text-fg mt-3 mb-1 font-semibold">
            {t('watch.gifts')}: {gift_total}
          </h3>
          <div className={CARD}>
            {gifts.shown.map((gift, index) => (
              <div className="px-4 py-2" key={`${gift.title}-${index}`}>
                <p className="text-fg">
                  {[gift.title, gift.model, gift.backdrop]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <p className="text-hint text-xs">
                  {t('watch.from')}:{' '}
                  {gift.sender_url ? (
                    <a
                      className="text-link"
                      href={gift.sender_url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {gift.sender}
                    </a>
                  ) : (
                    (gift.sender ?? t('watch.anonymous'))
                  )}
                </p>
                {gift.text && <p className="text-fg text-xs">«{gift.text}»</p>}
              </div>
            ))}
          </div>
          <Pager onChange={setGiftPage} page={gifts.page} pages={gifts.pages} />
        </>
      )}

      <h3 className="text-fg mt-3 mb-1 font-semibold">{t('watch.history')}</h3>
      {changes.shown.length === 0 && (
        <p className="text-hint">{t('watch.noChanges')}</p>
      )}
      {changes.shown.map((change, index) => (
        <p className="text-hint mt-1" key={`${change.ts}-${index}`}>
          {new Date(change.ts * 1000).toLocaleString()},{' '}
          {t(`watch.field.${change.field}` as TranslationKey)}
          {(change.new ?? change.old) &&
            !/photo|color|emoji/.test(change.field) &&
            `: ${change.new ?? change.old}`}
        </p>
      ))}
      <Pager
        onChange={setChangePage}
        page={changes.page}
        pages={changes.pages}
      />
    </div>
  );
}
