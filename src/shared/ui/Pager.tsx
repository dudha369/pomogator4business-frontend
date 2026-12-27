import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}

/** `‹ 2/5 ›` под списком; при одной странице не рисуется. */
export function Pager({ page, pages, onChange }: Props) {
  if (pages <= 1) return null;
  return (
    <div className="text-accent mt-2 flex items-center justify-center gap-6">
      <button
        aria-label="‹"
        className="p-2"
        onClick={() => onChange((page - 1 + pages) % pages)}
        type="button"
      >
        <ChevronLeft size={20} />
      </button>
      <span className="text-hint text-sm">
        {page + 1}/{pages}
      </span>
      <button
        aria-label="›"
        className="p-2"
        onClick={() => onChange((page + 1) % pages)}
        type="button"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
