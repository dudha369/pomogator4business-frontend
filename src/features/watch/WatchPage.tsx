import { KeywordsSection } from '@/features/watch/components/KeywordsSection';
import { PeopleSection } from '@/features/watch/components/PeopleSection';
import { useWatch } from '@/features/watch/hooks/useWatch';
import { useLocale } from '@/shared/i18n';
import { ErrorState } from '@/shared/ui/loading/ErrorState';

export function WatchPage() {
  const { t } = useLocale();
  const state = useWatch();

  if (state.isPending) {
    return <div className="page__status">{t('watch.loading')}</div>;
  }
  if (state.isError) {
    return (
      <ErrorState error={state.error} onRetry={() => void state.refetch()} />
    );
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{t('watch.title')}</h1>
      </header>
      <PeopleSection state={state.data} />
      <KeywordsSection state={state.data} />
    </div>
  );
}
