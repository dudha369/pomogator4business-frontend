import { useTheme } from '@/shared/context/ThemeContext';
import { type AutoRetry, useErrorView } from '@/shared/hooks/useErrorView';
import { withOpacity } from '@/shared/lib/colors';
import type { ErrorKind } from '@/shared/lib/errorCatalog';
import { ErrorContent } from '@/shared/ui/loading/ErrorContent';

interface Props {
  /** Исходная ошибка: вид определит классификация и диагностика сети. */
  error?: unknown;
  /** Фиксированный вид (не из Telegram, маршрут не найден). */
  kind?: ErrorKind;
  onRetry?: () => void;
  auto?: AutoRetry;
}

/** Экран ошибки на весь экран. Единственное место, где рисуется каталог видов. */
export function ErrorScreen({ error, kind, onRetry, auto }: Props) {
  const theme = useTheme();
  const view = useErrorView(error, auto);

  return (
    <div
      className="fixed inset-0 z-999 flex flex-col items-center justify-center overflow-y-auto py-6 backdrop-blur-sm"
      style={{ backgroundColor: withOpacity(theme.bg_color, 0.85) }}
    >
      <ErrorContent
        kind={kind ?? view.kind}
        info={view.info}
        onRetry={onRetry}
      />
    </div>
  );
}
