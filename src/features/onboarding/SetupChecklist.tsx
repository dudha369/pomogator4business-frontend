import { useState } from 'react';
import {
  useAccount,
  useSyncTimezoneName,
} from '@/features/account/hooks/useAccount';
import { pendingSteps } from '@/features/onboarding/steps';
import { useLocale } from '@/shared/i18n';

const BOT_URL: string | undefined = import.meta.env.VITE_BOT_URL;
const DISMISS_KEY = 'setup-timezone-dismissed';

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export function SetupChecklist({ connected }: { connected: boolean }) {
  const { t } = useLocale();
  const account = useAccount();
  const sync = useSyncTimezoneName();
  const [dismissed, setDismissed] = useState(wasDismissed);

  if (!account.data) return null;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const steps = pendingSteps({
    connected,
    timezone: account.data.timezone ?? null,
    offsetMinutes: account.data.timezone_offset_minutes,
    deviceOffsetMinutes: -new Date().getTimezoneOffset(),
    timezoneDismissed: dismissed,
  });
  if (steps.length === 0) return null;

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // без хранилища шаг вернётся после перезапуска
    }
  }

  return (
    <section className="border-line bg-card text-fg mb-4 flex flex-col gap-3 rounded-2xl border px-4 py-3">
      <h2 className="font-semibold">{t('setup.title')}</h2>
      {steps.includes('bot') && (
        <div>
          <p>{t('setup.bot')}</p>
          {BOT_URL && (
            <a className="text-accent" href={`${BOT_URL}?start=connect`}>
              {t('setup.botAction')}
            </a>
          )}
        </div>
      )}
      {steps.includes('timezone') && (
        <div>
          <p>{t('setup.timezone')}</p>
          <div className="flex gap-4">
            <button
              type="button"
              className="text-accent"
              disabled={sync.isPending}
              onClick={() => sync.mutate(zone)}
            >
              {t('setup.timezoneAction', { zone })}
            </button>
            <button type="button" className="opacity-60" onClick={dismiss}>
              {t('setup.skip')}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
