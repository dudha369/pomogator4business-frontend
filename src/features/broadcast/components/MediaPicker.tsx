import { useRef, useState } from 'react';

import { BTN, BTN_DANGER } from '@/features/admin/components/ui';
import { uploadMedia } from '@/features/broadcast/api';
import { broadcastError } from '@/features/broadcast/errors';
import type { Media } from '@/features/broadcast/types';
import { useLocale } from '@/shared/i18n';

interface Props {
  value: Media | null;
  onChange: (media: Media | null) => void;
  /** Rich-блок собирает несколько файлов: кнопка «Добавить» остаётся после первого. */
  multiple?: boolean;
  onAdd?: (media: Media) => void;
}

/** Загрузка файла: бэкенд отправляет его админу, забирает `file_id` и удаляет сообщение. */
export function MediaPicker({ value, onChange, multiple, onAdd }: Props) {
  const { t } = useLocale();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const media = await uploadMedia(file);
      if (multiple && onAdd) onAdd(media);
      else onChange(media);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {value && !multiple && (
        <p className="text-fg text-sm">
          {t(`broadcast.media.${value.type}` as 'broadcast.media.photo')}
          {value.name ? ` · ${value.name}` : ''}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={BTN}
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy
            ? t('broadcast.uploading')
            : multiple || !value
              ? t('broadcast.attach')
              : t('broadcast.replace')}
        </button>
        {value && !multiple && (
          <button
            type="button"
            className={BTN_DANGER}
            onClick={() => onChange(null)}
          >
            {t('broadcast.detach')}
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        hidden
        onChange={(e) => void pick(e.target.files?.[0])}
      />
      {error != null && (
        <p className="text-sm text-red-500">{broadcastError(t, error)}</p>
      )}
    </div>
  );
}
