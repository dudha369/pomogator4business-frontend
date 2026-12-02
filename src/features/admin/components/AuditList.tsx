import { formatDate } from '@/features/admin/lib';
import type { AuditRow } from '@/features/admin/types';
import { CARD } from '@/features/admin/components/ui';

/** Строки журнала: действие, кто и над кем; `details` — только метаданные. */
export function AuditList({ rows }: { rows: AuditRow[] }) {
  return (
    <div className={CARD}>
      {rows.map((r) => (
        <div className="px-4 py-3" key={r.id}>
          <div className="text-fg flex justify-between gap-2 text-sm">
            <span className="font-medium">{r.action}</span>
            <span className="text-hint">{formatDate(r.created_at)}</span>
          </div>
          <div className="text-hint text-xs">
            {r.actor_id}
            {r.target_id != null && ` → ${r.target_id}`}
            {Object.keys(r.details).length > 0 &&
              ` · ${JSON.stringify(r.details)}`}
          </div>
        </div>
      ))}
    </div>
  );
}
