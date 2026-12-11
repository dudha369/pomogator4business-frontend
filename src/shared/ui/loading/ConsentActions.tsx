import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '@/shared/api/client';
import type { Schema } from '@/shared/api/schema';
import { useTheme } from '@/shared/context/ThemeContext';
import { useLocale } from '@/shared/i18n';

type Consent = Schema<'ConsentOut'>;

/**
 * Экран `terms_required`: ссылки на документы и «Принимаю». После согласия
 * перезагружаем приложение: все запросы, упавшие с 403, пойдут заново.
 */
export function ConsentActions() {
  const theme = useTheme();
  const { t } = useLocale();
  const [consent, setConsent] = useState<Consent | null>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiGet<Consent>('/api/consent')
      .then(setConsent)
      .catch(() => setConsent(null)); // без ссылок кнопка «Принимаю» всё равно работает
  }, []);

  async function accept() {
    setSaving(true);
    setFailed(false);
    try {
      await apiPost<Consent>('/api/consent', {});
      window.location.reload();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }

  const links = [
    { url: consent?.terms_url, label: t('errors.consent.terms') },
    { url: consent?.privacy_url, label: t('errors.consent.privacy') },
  ].filter((link): link is { url: string; label: string } => Boolean(link.url));

  return (
    <div className="flex flex-col items-center gap-3">
      {links.map((link) => (
        <a
          className="text-sm font-medium underline"
          href={link.url}
          key={link.url}
          rel="noreferrer"
          style={{ color: theme.link_color }}
          target="_blank"
        >
          {link.label}
        </a>
      ))}
      <button
        className="rounded-xl px-6 py-2.5 text-base leading-none font-medium transition-transform duration-300 active:scale-95 disabled:opacity-50"
        disabled={saving}
        onClick={() => void accept()}
        style={{
          backgroundColor: theme.accent_color,
          color: theme.button_text_color,
        }}
        type="button"
      >
        {t('errors.consent.accept')}
      </button>
      {failed && (
        <p
          className="text-sm font-medium"
          style={{ color: theme.destructive_text_color }}
        >
          {t('errors.consent.failed')}
        </p>
      )}
    </div>
  );
}
