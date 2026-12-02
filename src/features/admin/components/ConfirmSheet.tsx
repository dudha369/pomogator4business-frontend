import type { ReactNode } from 'react';

import { adminErrorKey } from '@/features/admin/lib';
import { useLocale } from '@/shared/i18n';
import { BottomSheet } from '@/shared/ui/BottomSheet/BottomSheet';

interface Props {
  open: boolean;
  title: string;
  /** Что произойдёт: опасные действия подтверждаются вторым нажатием. */
  text?: string;
  children?: ReactNode;
  pending?: boolean;
  error?: unknown;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmSheet({
  open,
  title,
  text,
  children,
  pending,
  error,
  confirmLabel,
  onConfirm,
  onClose,
}: Props) {
  const { t } = useLocale();
  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="flex flex-col gap-3 p-4">
        <h2 className="text-fg text-lg font-semibold">{title}</h2>
        {text && (
          <p className="text-hint text-sm whitespace-pre-line">{text}</p>
        )}
        {children}
        {error != null && (
          <p className="text-sm text-red-500">{t(adminErrorKey(error))}</p>
        )}
        <div className="flex gap-2">
          <button
            className="border-line bg-card text-fg flex-1 rounded-xl border px-4 py-3"
            onClick={onClose}
            type="button"
          >
            {t('admin.cancel')}
          </button>
          <button
            className="bg-accent flex-1 rounded-xl px-4 py-3 font-medium text-white disabled:opacity-50"
            disabled={pending}
            onClick={onConfirm}
            type="button"
          >
            {confirmLabel ?? t('admin.confirm')}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
