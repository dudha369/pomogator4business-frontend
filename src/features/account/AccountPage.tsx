import { useEffect, useRef, useState } from 'react';
import { postEvent, requestEmojiStatusAccess } from '@tma.js/sdk-react';

import { Section } from '@/shared/ui/Section';
import { Switch } from '@/shared/ui/Switch';
import { useLocale } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { ClockStylePreview } from '@/features/account/components/ClockStylePreview';
import {
  useAccount,
  useChangeClockStyle,
  useChangeTimezone,
  useSyncTimezoneName,
  useToggleEmojiStatus,
  useTogglePromo,
} from '@/features/account/hooks/useAccount';
import {
  autoApplyTimezone,
  TIMEZONE_OPTIONS,
  timezoneLabel,
} from '@/features/account/timezone';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

export function AccountPage() {
  const { t, locale } = useLocale();
  const { data: account, isPending, isError, error, refetch } = useAccount();

  // Превью часов показывает текущую минуту: перечитываем на границе каждой минуты
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(
        () => {
          void refetch();
          schedule();
        },
        60_000 - (Date.now() % 60_000) + 500,
      );
    };
    schedule();
    return () => clearTimeout(timer);
  }, [refetch]);
  const toggleEmojiStatus = useToggleEmojiStatus();
  const togglePromo = useTogglePromo();
  const changeClockStyle = useChangeClockStyle();
  const changeTimezone = useChangeTimezone();
  const syncTimezone = useSyncTimezoneName();
  const [requesting, setRequesting] = useState(false);
  const [accessMessage, setAccessMessage] = useState<string | null>(null);
  const autoTimezoneChecked = useRef(false);

  // один раз после загрузки: отправляем пояс устройства (по IANA-имени — с учётом DST)
  useEffect(() => {
    if (!account || autoTimezoneChecked.current) return;
    autoTimezoneChecked.current = true;
    void autoApplyTimezone(account.timezone, syncTimezone.mutate);
  }, [account, syncTimezone.mutate]);

  async function handleRequestAccess() {
    setRequesting(true);
    setAccessMessage(null);
    try {
      const status = await requestEmojiStatusAccess({});
      if (status === 'allowed') {
        postEvent('web_app_data_send', {
          data: JSON.stringify({ emoji_status_access: true }),
        });
      } else {
        setAccessMessage(t('account.accessDenied'));
      }
    } catch {
      setAccessMessage(t('account.unsupported'));
    } finally {
      setRequesting(false);
    }
  }

  function handleStyleChange(style: string) {
    if (account && style !== account.emoji_status.style) {
      changeClockStyle.mutate(style);
    }
  }

  if (isPending) {
    return <div className="page__status">{t('account.loading')}</div>;
  }
  if (isError) {
    return <ErrorState error={error} onRetry={() => void refetch()} />;
  }

  const clockStyles = account.emoji_status.styles.filter(
    (style) => style.available,
  );

  const grantedRights = Object.entries(account.connection?.rights ?? {}).filter(
    ([, value]) => value === true,
  );

  return (
    <div className="page">
      <header className="page__header">
        <h1>{t('account.title')}</h1>
      </header>

      <Section title={t('account.connectionSection')}>
        {account.connection ? (
          <>
            <div className="info-row">
              <span className="info-row__label">{t('account.owner')}</span>
              <span className="info-row__value">
                {account.connection.owner_name}
                {account.connection.owner_username &&
                  ` (@${account.connection.owner_username})`}
              </span>
            </div>
            <div className="info-row">
              <span className="info-row__label">{t('account.prefix')}</span>
              <span className="info-row__value">
                {account.connection.prefix}
              </span>
            </div>
            {grantedRights.length > 0 ? (
              <div className="rights-list">
                {grantedRights.map(([key]) => (
                  <div className="rights-list__item" key={key}>
                    ✅ {t(`rights.${key}`)}
                  </div>
                ))}
              </div>
            ) : (
              <p className="section__hint">{t('account.rightsEmpty')}</p>
            )}
          </>
        ) : (
          <p className="section__hint">{t('account.notConnected')}</p>
        )}
      </Section>

      <Section title={t('account.timezoneSection')}>
        <select
          className="timezone-select"
          disabled={changeTimezone.isPending}
          onChange={(e) => changeTimezone.mutate(Number(e.target.value))}
          value={account.timezone_offset_minutes}
        >
          {TIMEZONE_OPTIONS.map((opt) => (
            <option key={opt.offsetMinutes} value={opt.offsetMinutes}>
              {timezoneLabel(opt, locale)}
            </option>
          ))}
        </select>
        <p className="section__hint">{t('account.timezoneHint')}</p>
      </Section>

      <Section title={t('account.emojiSection')}>
        {account.emoji_status.granted ? (
          <>
            <div className="info-row">
              <span className="info-row__label">
                {t('account.emojiEnabled')}
              </span>
              <Switch
                checked={account.emoji_status.enabled}
                onChange={toggleEmojiStatus.mutate}
              />
            </div>
            {clockStyles.length > 1 && (
              <div className="mt-3">
                <span className="info-row__label">
                  {t('account.clockStyle')}
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {clockStyles.map((style) => {
                    const active = style.id === account.emoji_status.style;
                    return (
                      <button
                        aria-pressed={active}
                        className={cn(
                          'bg-page flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-xs transition disabled:opacity-50',
                          active
                            ? 'border-accent text-accent'
                            : 'border-line text-fg',
                        )}
                        disabled={changeClockStyle.isPending}
                        key={style.id}
                        onClick={() => handleStyleChange(style.id)}
                        type="button"
                      >
                        <ClockStylePreview emojiId={style.preview_emoji_id} />
                        <span>
                          {style.titles[locale] ?? style.titles.en ?? style.id}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <p className="section__hint">{t('account.emojiExample')}</p>
            <p className="section__hint">{t('account.emojiDisableNote')}</p>
          </>
        ) : (
          <>
            <p className="section__hint">{t('account.emojiHint')}</p>
            <p className="section__hint">{t('account.emojiExample')}</p>
            <button
              className="prefix-editor__save"
              disabled={requesting}
              onClick={handleRequestAccess}
              type="button"
            >
              {requesting
                ? t('account.requesting')
                : t('account.requestAccess')}
            </button>
            {accessMessage && (
              <p className="prefix-editor__error">{accessMessage}</p>
            )}
          </>
        )}
      </Section>

      <Section title={t('account.promoSection')}>
        <div className="info-row">
          <span className="info-row__label">{t('account.promoEnabled')}</span>
          <Switch
            checked={!account.promo_opt_out}
            onChange={togglePromo.mutate}
          />
        </div>
        <p className="section__hint">{t('account.promoHint')}</p>
      </Section>
    </div>
  );
}
