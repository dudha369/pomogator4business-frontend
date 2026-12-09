import { useState } from 'react';

import { BTN, BTN_DANGER, CARD, INPUT } from '@/features/admin/components/ui';
import { useAdminAction } from '@/features/admin/hooks/useAdmin';
import { formatDate, parseLocalDateTime } from '@/features/admin/lib';
import { deleteAnnouncement, putAnnouncement } from '@/features/broadcast/api';
import { broadcastError } from '@/features/broadcast/errors';
import { useAnnouncement } from '@/features/broadcast/hooks';
import { ANNOUNCE_LIMIT } from '@/features/broadcast/lib';
import { useLocale } from '@/shared/i18n';

const LOCALES = ['ru', 'en', 'uk'] as const;

/** Объявление-баннер: строка в меню бота и баннер на Главной, ничего не рассылается. */
export function AnnouncementBlock({ canEdit }: { canEdit: boolean }) {
  const { t } = useLocale();
  const { data } = useAnnouncement();
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [until, setUntil] = useState('');
  const save = useAdminAction(putAnnouncement);
  const clear = useAdminAction(deleteAnnouncement);
  const current = data?.texts ?? {};
  const value = (l: string) => texts[l] ?? current[l] ?? '';

  return (
    <section className={`${CARD} flex flex-col gap-3 p-4`}>
      <h3 className="text-fg font-semibold">{t('broadcast.announce')}</h3>
      <p className="text-hint text-sm">
        {data?.active
          ? t('broadcast.announce.on', {
              v: data.until ? formatDate(data.until) : '—',
            })
          : t('broadcast.announce.off')}
      </p>
      {canEdit && (
        <>
          {LOCALES.map((l) => (
            <label key={l} className="text-hint flex flex-col gap-1 text-sm">
              {l.toUpperCase()}
              <textarea
                className={INPUT}
                rows={2}
                maxLength={ANNOUNCE_LIMIT}
                value={value(l)}
                onChange={(e) => setTexts({ ...texts, [l]: e.target.value })}
              />
            </label>
          ))}
          <label className="text-hint flex flex-col gap-1 text-sm">
            {t('broadcast.announce.until')}
            <input
              type="datetime-local"
              className={INPUT}
              value={until}
              onChange={(e) => setUntil(e.target.value)}
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              className={BTN}
              disabled={save.isPending}
              onClick={() =>
                save.mutate({
                  texts: Object.fromEntries(
                    LOCALES.map((l) => [l, value(l)] as const).filter(([, v]) =>
                      v.trim(),
                    ),
                  ),
                  until: until ? parseLocalDateTime(until) : null,
                })
              }
            >
              {t('broadcast.save')}
            </button>
            {data && Object.keys(current).length > 0 && (
              <button
                type="button"
                className={BTN_DANGER}
                onClick={() => {
                  setTexts({});
                  clear.mutate(undefined);
                }}
              >
                {t('broadcast.announce.clear')}
              </button>
            )}
          </div>
          {(save.error ?? clear.error) != null && (
            <p className="text-sm text-red-500">
              {broadcastError(t, save.error ?? clear.error)}
            </p>
          )}
        </>
      )}
    </section>
  );
}
