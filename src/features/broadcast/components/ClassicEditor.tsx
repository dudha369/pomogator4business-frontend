import { FormatBar } from '@/features/broadcast/components/FormatBar';
import { MediaPicker } from '@/features/broadcast/components/MediaPicker';
import { CAPTION_LIMIT, TEXT_LIMIT } from '@/features/broadcast/lib';
import type { ClassicBody } from '@/features/broadcast/types';
import { useLocale } from '@/shared/i18n';

const VISUAL = ['photo', 'video', 'animation'];

interface Props {
  body: ClassicBody;
  onChange: (body: ClassicBody) => void;
}

/** Обычное сообщение: Telegram-HTML и один файл (с подписью до 1024 символов). */
export function ClassicEditor({ body, onChange }: Props) {
  const { t } = useLocale();
  const visual = body.media ? VISUAL.includes(body.media.type) : false;
  return (
    <div className="flex flex-col gap-3">
      <FormatBar
        value={body.text}
        limit={body.media ? CAPTION_LIMIT : TEXT_LIMIT}
        placeholder={t('broadcast.textPlaceholder')}
        onChange={(text) => onChange({ ...body, text })}
      />
      <MediaPicker
        value={body.media ?? null}
        onChange={(media) => onChange({ ...body, media })}
      />
      {visual && (
        <div className="text-fg flex flex-col gap-1 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={body.spoiler ?? false}
              onChange={(e) => onChange({ ...body, spoiler: e.target.checked })}
            />
            {t('broadcast.spoiler')}
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={body.caption_above ?? false}
              onChange={(e) =>
                onChange({ ...body, caption_above: e.target.checked })
              }
            />
            {t('broadcast.captionAbove')}
          </label>
        </div>
      )}
    </div>
  );
}
