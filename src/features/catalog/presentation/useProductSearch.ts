import { useCallback, useEffect, useRef, useState } from 'react';
import { catalogService } from '@features/catalog/data/catalogContainer';
import type { ProductListItem, ProductQuery } from '@features/catalog/domain/catalogModels';
import type { AppError } from '@shared/errors/AppError';
import { isAbortError, toAppError } from '@shared/errors/errorMessage';

export type SearchFilters = Omit<ProductQuery, 'limit' | 'offset'>;

interface SearchState {
  status: 'loading' | 'error' | 'success';
  items: ProductListItem[];
  total: number;
  error: AppError | null;
  loadingMore: boolean;
}

const initial: SearchState = { status: 'loading', items: [], total: 0, error: null, loadingMore: false };

/** Paginated product search: first page on filter change, "load more" appends. */
export function useProductSearch(filters: SearchFilters) {
  const [state, setState] = useState<SearchState>(initial);
  const [attempt, setAttempt] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const key = JSON.stringify(filters);

  useEffect(() => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setState(initial);
    catalogService.search(JSON.parse(key) as SearchFilters, 0, current.signal).then(
      (page) => setState({ status: 'success', items: [...page.items], total: page.total, error: null, loadingMore: false }),
      (error: unknown) => {
        if (current.signal.aborted || isAbortError(error)) return;
        setState({ ...initial, status: 'error', error: toAppError(error) });
      },
    );
    return () => current.abort();
  }, [key, attempt]);

  const loadMore = useCallback(() => {
    const current = controller.current;
    if (!current || state.loadingMore || state.items.length >= state.total) return;
    setState((value) => ({ ...value, loadingMore: true }));
    catalogService.search(JSON.parse(key) as SearchFilters, state.items.length, current.signal).then(
      (page) => setState((value) => ({ ...value, items: [...value.items, ...page.items], total: page.total, loadingMore: false })),
      (error: unknown) => {
        if (current.signal.aborted || isAbortError(error)) return;
        setState((value) => ({ ...value, loadingMore: false, error: toAppError(error) }));
      },
    );
  }, [key, state.items.length, state.loadingMore, state.total]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, hasMore: state.items.length < state.total, loadMore, reload };
}
