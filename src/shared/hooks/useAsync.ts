import { useCallback, useEffect, useState, type DependencyList } from 'react';
import type { AppError } from '@shared/errors/AppError';
import { isAbortError, toAppError } from '@shared/errors/errorMessage';

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: AppError }
  | { status: 'success'; data: T };

export interface AsyncResult<T> {
  state: AsyncState<T>;
  reload: () => void;
}

/** Runs a cancellable load and exposes loading / error / success plus a retry. */
export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>, deps: DependencyList): AsyncResult<T> {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ status: 'success', data });
      },
      (error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) return;
        setState({ status: 'error', error: toAppError(error) });
      },
    );
    return () => controller.abort();
    // The caller owns the dependency list, exactly like useEffect.
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { state, reload };
}
