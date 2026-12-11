import type { Schema } from '@/shared/api/schema';

export type BroadcastRow = Schema<'BroadcastRowOut'>;
export type BroadcastDetail = Schema<'BroadcastDetailOut'>;
export type BroadcastReport = Schema<'BroadcastReportOut'>;
export type BroadcastPreview = Schema<'BroadcastPreviewOut'>;
export type BroadcastRecipient = Schema<'BroadcastRecipientOut'>;
export type Announcement = Schema<'AnnouncementOut'>;

export type BroadcastFormat = 'classic' | 'rich';
type MediaType =
  'photo' | 'video' | 'animation' | 'document' | 'audio' | 'voice';

export interface Media {
  type: MediaType;
  file_id: string;
  name?: string | null;
  size?: number | null;
}

export type Layout = 'single' | 'slideshow' | 'collage';

/** Блоки Rich: форма та же, что у `content.py` на бэкенде (там и проверяется). */
export type Block =
  | { t: 'text'; html: string }
  | { t: 'quote'; html: string }
  | { t: 'details'; title: string; html: string; open?: boolean }
  | { t: 'footer'; html: string }
  | {
      t: 'media';
      items: Media[];
      layout: Layout;
      caption?: string;
      spoiler?: boolean;
    };

export interface ClassicBody {
  text: string;
  media?: Media | null;
  spoiler?: boolean;
  caption_above?: boolean;
}

export interface RichBody {
  blocks: Block[];
}

export type ButtonKind = 'url' | 'web' | 'cb';
export const BUTTON_ACTIONS = [
  'ack',
  'dismiss',
  'menu',
  'plan',
  'settings',
] as const;
export const BUTTON_STYLES = ['success', 'primary', 'danger'] as const;

export interface ButtonSpec {
  text: string;
  kind: ButtonKind;
  url?: string;
  route?: string;
  action?: (typeof BUTTON_ACTIONS)[number];
  reply?: string;
  style?: (typeof BUTTON_STYLES)[number];
}
export type ButtonRows = ButtonSpec[][];

export type SegmentMode = 'all' | 'filter' | 'list';
export type PrevOutcome = 'sent' | 'not_sent' | 'clicked' | 'not_clicked';

export interface SegmentSpec {
  mode: SegmentMode;
  languages: string[];
  plans: string[];
  sources: string[];
  active_days: number | null;
  inactive_days: number | null;
  labels: string[];
  connected: boolean | null;
  prev: { id: number; outcome: PrevOutcome } | null;
  sample_percent: number | null;
  include: number[];
  exclude: number[];
  /** Рекламная: без отказавшихся от рекламы и без принявших условия. */
  promo: boolean;
}

export interface Draft {
  id: number | null;
  title: string;
  format: BroadcastFormat;
  body: ClassicBody | RichBody;
  buttons: ButtonRows;
  segment: SegmentSpec;
}
