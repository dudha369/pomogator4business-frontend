import { useErrorView } from '@/shared/hooks/useErrorView';
import { ErrorContent } from '@/shared/ui/loading/ErrorContent';

interface Props {
  error: unknown;
  onRetry?: () => void;
}

/** Ошибка внутри страницы (не закрывает приложение): тот же каталог, что у
 * `ErrorScreen`, но в потоке страницы и без автоповтора. */
export function ErrorState({ error, onRetry }: Props) {
  const view = useErrorView(error);
  return (
    <div className="flex justify-center py-8">
      <ErrorContent
        compact
        kind={view.kind}
        info={view.info}
        onRetry={onRetry}
      />
    </div>
  );
}
