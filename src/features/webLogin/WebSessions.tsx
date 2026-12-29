import { useMutation, useQuery } from '@tanstack/react-query';
import { request } from '@/shared/api/request';
import { useLocale } from '@/shared/i18n';
import { Section } from '@/shared/ui/Section';
import type { Schema } from '@/shared/api/schema';

const KEY = ['web-sessions'] as const;

export function WebSessions() {
  const { t, locale } = useLocale();
  const sessions = useQuery({
    queryKey: KEY,
    queryFn: async ({ signal }) =>
      (
        await request<Schema<'WebSessionOut'>[]>(
          'api/web/sessions',
          'GET',
          undefined,
          { signal },
        )
      ).data,
  });
  const revoke = useMutation({
    mutationFn: () => request('api/web/sessions', 'DELETE'),
    onSuccess: () => sessions.refetch(),
  });

  if (!sessions.data) return null;
  return (
    <Section title={t('web.sessions')}>
      <div className="flex flex-col gap-2 p-4 text-sm">
        {sessions.data.length === 0 && <p>{t('web.none')}</p>}
        {sessions.data.map((session, index) => (
          <p key={index} className="break-words">
            {new Date(session.last_used * 1000).toLocaleString(locale)}
            <br />
            <span className="opacity-60">{session.user_agent}</span>
          </p>
        ))}
        {sessions.data.length > 0 && (
          <button
            type="button"
            className="self-start underline"
            disabled={revoke.isPending}
            onClick={() => revoke.mutate()}
          >
            {t('web.revoke')}
          </button>
        )}
      </div>
    </Section>
  );
}
