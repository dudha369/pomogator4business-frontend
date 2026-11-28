import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { ErrorScreen } from '@/shared/ui/loading/ErrorScreen';

export const RouterErrorBoundary = () => {
  const error = useRouteError();
  console.error('Router error caught:', error);

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <ErrorScreen kind="not_found" />;
  }
  // перезагрузка лечит и «устарело после выкладки», и оборванную связь
  return <ErrorScreen error={error} onRetry={() => window.location.reload()} />;
};
