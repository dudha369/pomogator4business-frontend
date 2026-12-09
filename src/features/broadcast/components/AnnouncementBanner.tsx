import { useState } from 'react';

import { useAppStatus } from '@/features/admin/hooks/useAdmin';

const KEY = 'announcement_dismissed';

const read = (): number => {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0; // хранилище может быть недоступно: баннер просто покажется снова
  }
};

/** Объявление на Главной для всех пользователей; закрытие помнится по id объявления. */
export function AnnouncementBanner() {
  const { data } = useAppStatus();
  const [dismissed, setDismissed] = useState(read);
  const note = data?.announcement;
  if (!note || note.id === dismissed) return null;
  return (
    <div
      role="status"
      className="border-line bg-card text-fg flex items-start gap-3 rounded-2xl border p-3 text-sm"
    >
      <span className="flex-1 whitespace-pre-line">📣 {note.text}</span>
      <button
        type="button"
        aria-label="✕"
        className="text-hint"
        onClick={() => {
          try {
            localStorage.setItem(KEY, String(note.id));
          } catch {
            /* не критично */
          }
          setDismissed(note.id);
        }}
      >
        ✕
      </button>
    </div>
  );
}
