import { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { request } from '@/shared/api/request';
import { setWebToken } from '@/shared/api/webSession';
import { useLocale } from '@/shared/i18n';
import type { Schema } from '@/shared/api/schema';

const POLL_MS = 2000;

export function WebLoginScreen() {
  const { t } = useLocale();
  const login = useMutation({
    mutationFn: async () =>
      (await request<Schema<'WebLoginOut'>>('api/web/login', 'POST')).data,
  });
  const { mutate, data } = login;

  useEffect(() => mutate(), [mutate]);

  useEffect(() => {
    if (!data) return;
    let timer: ReturnType<typeof setTimeout>;
    let active = true;
    const deadline = Date.now() + data.expires_in * 1000;

    async function poll() {
      try {
        const res = await request<Schema<'WebPollOut'>>(
          'api/web/login/poll',
          'POST',
          { secret: data!.secret },
        );
        if (res.data.token) {
          setWebToken(res.data.token);
          window.location.reload();
          return;
        }
      } catch {
        // разовый сбой сети: следующий опрос повторит
      }
      if (!active) return;
      if (Date.now() < deadline) timer = setTimeout(poll, POLL_MS);
      else mutate();
    }

    timer = setTimeout(poll, POLL_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [data, mutate]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 overflow-y-auto p-6 text-center">
      <h1 className="text-xl font-semibold">{t('web.title')}</h1>
      {login.isError && <p role="alert">{t('web.expired')}</p>}
      {login.isPending && <p>{t('loading')}</p>}
      {data && (
        <>
          <p className="max-w-xs">{t('web.hint')}</p>
          <img
            src={data.qr}
            alt={t('web.qr')}
            className="w-56 rounded-xl bg-white p-2"
          />
          <p className="font-mono text-4xl tracking-widest">{data.code}</p>
          <a
            href={data.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border px-5 py-3 font-medium"
          >
            {t('web.open')}
          </a>
        </>
      )}
      {!login.isPending && (
        <button type="button" className="underline" onClick={() => mutate()}>
          {t('web.again')}
        </button>
      )}
    </div>
  );
}
