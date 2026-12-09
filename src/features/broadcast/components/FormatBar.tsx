import { useRef } from 'react';

import { wrapSelection } from '@/features/broadcast/lib';
import { INPUT } from '@/features/admin/components/ui';

const TAGS: { label: string; open: string; close: string; title: string }[] = [
  { label: 'B', open: '<b>', close: '</b>', title: 'bold' },
  { label: 'I', open: '<i>', close: '</i>', title: 'italic' },
  { label: 'U', open: '<u>', close: '</u>', title: 'underline' },
  { label: 'S', open: '<s>', close: '</s>', title: 'strikethrough' },
  { label: '</>', open: '<code>', close: '</code>', title: 'code' },
  { label: '❝', open: '<blockquote>', close: '</blockquote>', title: 'quote' },
  {
    label: '▒',
    open: '<tg-spoiler>',
    close: '</tg-spoiler>',
    title: 'spoiler',
  },
  { label: '🔗', open: '<a href="https://">', close: '</a>', title: 'link' },
];

interface Props {
  value: string;
  onChange: (value: string) => void;
  limit?: number;
  rows?: number;
  placeholder?: string;
}

/** Поле с Telegram-HTML и панелью тегов: выделение оборачивается нажатием. */
export function FormatBar({
  value,
  onChange,
  limit,
  rows = 6,
  placeholder,
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const apply = (open: string, close: string) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = wrapSelection(value, start, end, open, close);
    onChange(next.value);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(next.caret, next.caret);
    });
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap gap-1">
        {TAGS.map((tag) => (
          <button
            key={tag.title}
            type="button"
            title={tag.title}
            aria-label={tag.title}
            className="border-line bg-card text-fg min-w-9 rounded-lg border px-2 py-1 text-sm active:opacity-70"
            onClick={() => apply(tag.open, tag.close)}
          >
            {tag.label}
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        className={INPUT}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {limit !== undefined && (
        <span
          className={`text-xs ${value.length > limit ? 'text-red-500' : 'text-hint'}`}
        >
          {value.length}/{limit}
        </span>
      )}
    </div>
  );
}
