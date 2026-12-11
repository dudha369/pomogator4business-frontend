import type {
  Block,
  BroadcastDetail,
  BroadcastFormat,
  BroadcastReport,
  ButtonRows,
  ClassicBody,
  Draft,
  RichBody,
  SegmentSpec,
} from '@/features/broadcast/types';

export const TEXT_LIMIT = 4096;
export const CAPTION_LIMIT = 1024;
export const ANNOUNCE_LIMIT = 300;
export const MAX_ROWS = 8;
export const MAX_PER_ROW = 3;
export const MAX_BUTTONS = 12;
export const MAX_ALBUM = 10;

const emptySegment = (): SegmentSpec => ({
  mode: 'all',
  languages: [],
  plans: [],
  sources: [],
  active_days: null,
  inactive_days: null,
  labels: [],
  connected: null,
  prev: null,
  sample_percent: null,
  include: [],
  exclude: [],
  promo: false,
});

export function emptyDraft(format: BroadcastFormat): Draft {
  return {
    id: null,
    title: '',
    format,
    body: format === 'classic' ? { text: '' } : { blocks: [] },
    buttons: [],
    segment: emptySegment(),
  };
}

/** Рассылка с сервера → черновик редактора (форму тела проверил бэкенд). */
export function toDraft(d: BroadcastDetail): Draft {
  return {
    id: d.id,
    title: d.title,
    format: d.format as BroadcastFormat,
    body: d.body as unknown as ClassicBody | RichBody,
    buttons: d.buttons as unknown as ButtonRows,
    segment: { ...emptySegment(), ...(d.segment as Partial<SegmentSpec>) },
  };
}

export type Issue =
  | 'empty'
  | 'textTooLong'
  | 'captionTooLong'
  | 'tooManyButtons'
  | 'emptySegment'
  | 'badButton';

export const countButtons = (rows: ButtonRows) =>
  rows.reduce((sum, row) => sum + row.length, 0);

const hasConditions = (s: SegmentSpec) =>
  s.languages.length > 0 ||
  s.plans.length > 0 ||
  s.sources.length > 0 ||
  s.labels.length > 0 ||
  s.active_days !== null ||
  s.inactive_days !== null ||
  s.connected !== null ||
  s.prev !== null;

/** Быстрая подсказка до отправки; последнее слово за сервером (`content.py`). */
export function draftIssues(draft: Draft): Issue[] {
  const issues: Issue[] = [];
  if (draft.format === 'classic') {
    const body = draft.body as ClassicBody;
    const text = body.text.trim();
    if (!text && !body.media) issues.push('empty');
    if (body.media && text.length > CAPTION_LIMIT)
      issues.push('captionTooLong');
    if (!body.media && text.length > TEXT_LIMIT) issues.push('textTooLong');
  } else if ((draft.body as RichBody).blocks.length === 0) {
    issues.push('empty');
  }
  const rows = draft.buttons;
  if (
    rows.length > MAX_ROWS ||
    rows.some((r) => r.length > MAX_PER_ROW) ||
    countButtons(rows) > MAX_BUTTONS
  ) {
    issues.push('tooManyButtons');
  }
  const bad = rows.flat().some((b) => {
    if (!b.text.trim()) return true;
    if (b.kind === 'url')
      return !/^(https?:\/\/|tg:\/\/|t\.me\/)/.test(b.url ?? '');
    if (b.kind === 'web') return !(b.route ?? '').startsWith('/');
    return !b.action;
  });
  if (bad) issues.push('badButton');
  const s = draft.segment;
  if (
    (s.mode === 'filter' && !hasConditions(s) && s.include.length === 0) ||
    (s.mode === 'list' && s.include.length === 0)
  ) {
    issues.push('emptySegment');
  }
  return issues;
}

export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** «@alice 123, @bob» → ['@alice', '123', '@bob']. */
export const parseTokens = (text: string): string[] =>
  text
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

/** Обернуть выделение тегом Telegram-HTML (для панели форматирования). */
export function wrapSelection(
  value: string,
  start: number,
  end: number,
  open: string,
  close: string,
) {
  const selected = value.slice(start, end);
  const next =
    value.slice(0, start) + open + selected + close + value.slice(end);
  return { value: next, caret: start + open.length + selected.length };
}

export const isLive = (status: string) =>
  status === 'scheduled' || status === 'running';

export function progress(report: BroadcastReport): number {
  if (!report.total) return 0;
  return Math.min(
    100,
    Math.round(((report.total - report.pending) / report.total) * 100),
  );
}

/** Rich-блок по виду: начальное значение для кнопки «Добавить блок». */
export function newBlock(kind: Block['t']): Block {
  switch (kind) {
    case 'details':
      return { t: 'details', title: '', html: '' };
    case 'media':
      return { t: 'media', items: [], layout: 'single' };
    default:
      return { t: kind, html: '' };
  }
}
