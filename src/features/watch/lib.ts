/** «5 минут назад» на языке интерфейса; `ts` — unix-секунды. */
export function timeAgo(ts: number, locale: string, now = Date.now()) {
  const seconds = Math.round(ts - now / 1000);
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (Math.abs(seconds) < 60) return format.format(seconds, 'second');
  if (Math.abs(seconds) < 3600) {
    return format.format(Math.round(seconds / 60), 'minute');
  }
  if (Math.abs(seconds) < 86400) {
    return format.format(Math.round(seconds / 3600), 'hour');
  }
  return format.format(Math.round(seconds / 86400), 'day');
}

export function pageOf<T>(items: T[], page: number, size: number) {
  const pages = Math.max(Math.ceil(items.length / size), 1);
  const current = Math.min(Math.max(page, 0), pages - 1);
  return {
    shown: items.slice(current * size, (current + 1) * size),
    page: current,
    pages,
  };
}
