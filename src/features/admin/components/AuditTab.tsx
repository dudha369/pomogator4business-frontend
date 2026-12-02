import { useState } from 'react';

import { AuditList } from '@/features/admin/components/AuditList';
import { BTN } from '@/features/admin/components/ui';
import { useAudit } from '@/features/admin/hooks/useAdmin';
import { useLocale } from '@/shared/i18n';

const PAGE = 30;

export function AuditTab() {
  const { t } = useLocale();
  const [offset, setOffset] = useState(0);
  const audit = useAudit(offset);
  if (!audit.data) {
    return <div className="page__status">{t('admin.loading')}</div>;
  }
  return (
    <>
      <AuditList rows={audit.data} />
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
        {audit.data.length === PAGE && (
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
  );
}
