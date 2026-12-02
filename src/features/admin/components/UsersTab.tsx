import { useState } from 'react';
import { Link } from 'react-router-dom';

import { BTN, CARD, INPUT, ROW } from '@/features/admin/components/ui';
import { useUsers } from '@/features/admin/hooks/useAdmin';
import { formatDate } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

const PAGE = 30;

export function UsersTab() {
  const { t } = useLocale();
  const [q, setQ] = useState('');
  const [banned, setBanned] = useState(false);
  const [offset, setOffset] = useState(0);
  const users = useUsers({ q, banned, offset });

  return (
    <>
      <input
        className={`${INPUT} mb-3`}
        onChange={(e) => {
          setQ(e.target.value);
          setOffset(0);
        }}
        placeholder={t('admin.users.search')}
        value={q}
      />
      <label className="text-fg mb-3 flex items-center gap-2 text-sm">
        <input
          checked={banned}
          onChange={(e) => {
            setBanned(e.target.checked);
            setOffset(0);
          }}
          type="checkbox"
        />
        {t('admin.users.onlyBanned')}
      </label>

      {users.isPending && (
        <div className="page__status">{t('admin.loading')}</div>
      )}
      {users.isError && (
        <ErrorState error={users.error} onRetry={() => void users.refetch()} />
      )}
      {users.data && (
        <>
          <p className="text-hint mb-2 text-sm">
            {t('admin.users.total', { count: users.data.total })}
          </p>
          {users.data.items.length === 0 ? (
            <p className="text-hint">{t('admin.users.empty')}</p>
          ) : (
            <div className={CARD}>
              {users.data.items.map((u) => (
                <Link
                  className={`${ROW} active:opacity-70`}
                  key={u.user_id}
                  to={`/admin/users/${u.user_id}`}
                >
                  <span className="min-w-0">
                    <span className="text-fg block truncate">
                      {u.banned && '⛔ '}
                      {u.name ?? u.user_id}
                      {u.username && ` @${u.username}`}
                    </span>
                    <span className="text-hint block text-xs">
                      {u.user_id} · {formatDate(u.last_seen)}
                      {u.labels.length > 0 && ` · ${u.labels.join(', ')}`}
                    </span>
                  </span>
                  <span className="text-accent text-sm">→</span>
                </Link>
              ))}
            </div>
          )}
          <div className="mt-3 flex gap-2">
            {offset > 0 && (
              <button
                className={BTN}
                onClick={() => setOffset(Math.max(0, offset - PAGE))}
                type="button"
              >
                ‹ {t('admin.back')}
              </button>
            )}
            {offset + PAGE < users.data.total && (
              <button
                className={BTN}
                onClick={() => setOffset(offset + PAGE)}
                type="button"
              >
                {t('admin.more')} ›
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
