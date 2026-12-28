import type { ReactNode } from 'react';
import { errorMessage } from '@shared/errors/errorMessage';
import type { AsyncState } from '@shared/hooks/useAsync';
import { Button } from '@shared/ui/Button';
import { Icon, type IconName } from '@shared/ui/Icon';

export function LoadingState({ label = '載入中…', rows = 3 }: { label?: string; rows?: number }) {
  return (
    <div className="skeleton" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="skeleton__row" />
      ))}
    </div>
  );
}

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  text?: string;
  action?: ReactNode;
}

export function EmptyState({ icon = 'search', title, text, action }: EmptyStateProps) {
  return (
    <div className="state">
      <span className="state__icon">
        <Icon name={icon} size={22} />
      </span>
      <p className="state__title">{title}</p>
      {text && <p className="state__text">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?(): void }) {
  return (
    <div className="state state--error" role="alert">
      <span className="state__icon">
        <Icon name="alert" size={22} />
      </span>
      <p className="state__title">無法載入</p>
      <p className="state__text">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          重試
        </Button>
      )}
    </div>
  );
}

interface AsyncViewProps<T> {
  state: AsyncState<T>;
  onRetry(): void;
  loadingLabel?: string;
  loadingRows?: number;
  isEmpty?(data: T): boolean;
  empty?: ReactNode;
  children(data: T): ReactNode;
}

/** One place that guarantees every async screen has loading, empty, error and retry states. */
export function AsyncView<T>({ state, onRetry, loadingLabel, loadingRows, isEmpty, empty, children }: AsyncViewProps<T>) {
  if (state.status === 'loading') return <LoadingState label={loadingLabel} rows={loadingRows} />;
  if (state.status === 'error') return <ErrorState error={state.error} onRetry={onRetry} />;
  if (isEmpty?.(state.data)) return <>{empty ?? <EmptyState title="沒有資料" />}</>;
  return <>{children(state.data)}</>;
}
