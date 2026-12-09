import { BTN, BTN_DANGER, INPUT } from '@/features/admin/components/ui';
import { FormatBar } from '@/features/broadcast/components/FormatBar';
import { MediaPicker } from '@/features/broadcast/components/MediaPicker';
import { MAX_ALBUM, moveItem, newBlock } from '@/features/broadcast/lib';
import type { Block, Layout, RichBody } from '@/features/broadcast/types';
import { useLocale } from '@/shared/i18n';

const KINDS: Block['t'][] = ['text', 'details', 'quote', 'media', 'footer'];
const LAYOUTS: Layout[] = ['single', 'slideshow', 'collage'];

interface Props {
  body: RichBody;
  onChange: (body: RichBody) => void;
}

function BlockFields({
  block,
  onChange,
}: {
  block: Block;
  onChange: (block: Block) => void;
}) {
  const { t } = useLocale();
  switch (block.t) {
    case 'text':
    case 'quote':
      return (
        <FormatBar
          value={block.html}
          rows={4}
          onChange={(html) => onChange({ ...block, html })}
        />
      );
    case 'footer':
      return (
        <FormatBar
          value={block.html}
          rows={2}
          limit={500}
          onChange={(html) => onChange({ ...block, html })}
        />
      );
    case 'details':
      return (
        <div className="flex flex-col gap-2">
          <input
            className={INPUT}
            value={block.title}
            maxLength={200}
            placeholder={t('broadcast.block.title')}
            onChange={(e) => onChange({ ...block, title: e.target.value })}
          />
          <FormatBar
            value={block.html}
            rows={4}
            onChange={(html) => onChange({ ...block, html })}
          />
          <label className="text-fg flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={block.open ?? false}
              onChange={(e) => onChange({ ...block, open: e.target.checked })}
            />
            {t('broadcast.block.open')}
          </label>
        </div>
      );
    case 'media':
      return (
        <div className="flex flex-col gap-2">
          <p className="text-hint text-sm">
            {t('broadcast.block.files', { n: block.items.length })}
          </p>
          {block.items.map((m, i) => (
            <div key={m.file_id} className="flex items-center gap-2">
              <span className="text-fg flex-1 text-sm">
                {t(`broadcast.media.${m.type}` as 'broadcast.media.photo')}
                {m.name ? ` · ${m.name}` : ''}
              </span>
              <button
                type="button"
                className={BTN_DANGER}
                onClick={() =>
                  onChange({
                    ...block,
                    items: block.items.filter((_, j) => j !== i),
                  })
                }
              >
                ✕
              </button>
            </div>
          ))}
          {block.items.length < MAX_ALBUM && (
            <MediaPicker
              multiple
              value={null}
              onChange={() => undefined}
              onAdd={(m) => onChange({ ...block, items: [...block.items, m] })}
            />
          )}
          <select
            className={INPUT}
            value={block.layout}
            onChange={(e) =>
              onChange({ ...block, layout: e.target.value as Layout })
            }
          >
            {LAYOUTS.map((l) => (
              <option key={l} value={l}>
                {t(`broadcast.layout.${l}` as 'broadcast.layout.single')}
              </option>
            ))}
          </select>
          <input
            className={INPUT}
            value={block.caption ?? ''}
            maxLength={1024}
            placeholder={t('broadcast.block.caption')}
            onChange={(e) => onChange({ ...block, caption: e.target.value })}
          />
        </div>
      );
  }
}

/** Конструктор Rich: блоки подряд, у каждого свои поля, порядок меняется стрелками. */
export function RichEditor({ body, onChange }: Props) {
  const { t } = useLocale();
  const set = (blocks: Block[]) => onChange({ blocks });
  return (
    <div className="flex flex-col gap-3">
      {body.blocks.map((block, i) => (
        <div
          key={i}
          className="border-line bg-card flex flex-col gap-2 rounded-2xl border p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <b className="text-fg text-sm">
              {t(`broadcast.block.${block.t}` as 'broadcast.block.text')}
            </b>
            <div className="flex gap-1">
              <button
                type="button"
                className={BTN}
                aria-label={t('broadcast.up')}
                onClick={() => set(moveItem(body.blocks, i, i - 1))}
              >
                ↑
              </button>
              <button
                type="button"
                className={BTN}
                aria-label={t('broadcast.down')}
                onClick={() => set(moveItem(body.blocks, i, i + 1))}
              >
                ↓
              </button>
              <button
                type="button"
                className={BTN_DANGER}
                aria-label={t('broadcast.remove')}
                onClick={() => set(body.blocks.filter((_, j) => j !== i))}
              >
                ✕
              </button>
            </div>
          </div>
          <BlockFields
            block={block}
            onChange={(next) =>
              set(body.blocks.map((b, j) => (j === i ? next : b)))
            }
          />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {KINDS.map((kind) => (
          <button
            key={kind}
            type="button"
            className={BTN}
            onClick={() => set([...body.blocks, newBlock(kind)])}
          >
            + {t(`broadcast.block.${kind}` as 'broadcast.block.text')}
          </button>
        ))}
      </div>
    </div>
  );
}
