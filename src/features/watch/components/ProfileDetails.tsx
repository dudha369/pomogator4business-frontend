import { useProfile } from '@/features/watch/hooks/useWatch';
import { useLocale, type TranslationKey } from '@/shared/i18n';

export function ProfileDetails({ userId }: { userId: number }) {
  const { t } = useLocale();
  const profile = useProfile(userId);

  if (!profile.data) {
    return <p className="text-hint text-sm">{t('watch.loading')}</p>;
  }
  const { bio, birthday, gift_total, gifts, collections, music, changes } =
    profile.data;
  const facts: [TranslationKey, string | null][] = [
    ['watch.field.bio', bio],
    ['watch.field.birthday', birthday],
    [
      'watch.gifts',
      gift_total
        ? `${gift_total}: ${gifts
            .slice(0, 10)
            .map((gift) => gift.title)
            .join(', ')}`
        : null,
    ],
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
      {changes.length === 0 && (
        <p className="text-hint">{t('watch.noChanges')}</p>
      )}
      {changes.map((change, index) => (
        <p className="text-hint mt-1" key={`${change.ts}-${index}`}>
          {new Date(change.ts * 1000).toLocaleDateString()} ·{' '}
          {t(`watch.field.${change.field}` as TranslationKey)}
          {(change.new ?? change.old) &&
            !/photo|color|emoji/.test(change.field) &&
            `: ${change.new ?? change.old}`}
        </p>
      ))}
    </div>
  );
}
