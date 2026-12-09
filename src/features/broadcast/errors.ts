import { ApiError } from '@/shared/api/ApiError';
import type { TranslationKey } from '@/shared/i18n';
import type { TranslateFn } from '@/shared/i18n/translate';

const KNOWN = new Set([
  'empty',
  'caption_too_long',
  'rich_too_long',
  'rich_voice',
  'bad_layout',
  'bad_url',
  'bad_route',
  'bad_action',
  'bad_style',
  'too_many_buttons',
  'invalid',
  'empty_segment',
  'no_recipients',
  'past',
  'too_many',
  'too_long',
  'ru_required',
  'bad_size',
  'not_running',
  'not_paused',
  'not_cancellable',
  'nothing_to_retry',
  'status_changed',
  'confirm_required',
]);

/** Понятная причина отказа бэкенда: `reason` из ответа → текст на языке пользователя. */
export function broadcastError(t: TranslateFn, error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'admin_forbidden') return t('broadcast.err.forbidden');
    const reason = error.reason ?? '';
    if (reason.startsWith('telegram:')) {
      return t('broadcast.err.telegram', { detail: reason.slice(9) });
    }
    if (reason.startsWith('status_')) return t('broadcast.err.status');
    if (KNOWN.has(reason)) {
      return t(`broadcast.err.${reason}` as TranslationKey);
    }
  }
  return t('broadcast.err.generic');
}
