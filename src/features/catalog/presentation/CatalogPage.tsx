import { Outlet, useParams, useSearchParams } from 'react-router-dom';
import { catalogService } from '@features/catalog/data/catalogContainer';
import type { SalesState } from '@features/catalog/domain/catalogModels';
import { ProductFilters, type FilterValues } from '@features/catalog/presentation/ProductFilters';
import { ProductList } from '@features/catalog/presentation/ProductList';
import { useProductSearch } from '@features/catalog/presentation/useProductSearch';
import { useAsync } from '@shared/hooks/useAsync';
import { Button } from '@shared/ui/Button';
import { MockDataNote } from '@shared/ui/Content';
import { SearchBox } from '@shared/ui/SearchBox';
import { EmptyState, ErrorState, LoadingState } from '@shared/ui/States';
import '@features/catalog/presentation/catalog.css';

/** 保單查詢: list on the left, product detail on the right when the screen is wide. */
export function CatalogPage() {
  const { productId } = useParams();
  const [params, setParams] = useSearchParams();
  const values: FilterValues = {
    categoryCode: params.get('category') ?? '',
    companyName: params.get('company') ?? '',
    status: (params.get('status') as SalesState | 'all' | null) ?? 'all',
  };
  const keyword = params.get('q') ?? '';

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value && value !== 'all') next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  const filterOptions = useAsync((signal) => catalogService.loadFilters(signal), []);
  const options = filterOptions.state.status === 'success' ? filterOptions.state.data : null;
  const search = useProductSearch({
    keyword: keyword || undefined,
    categoryCode: values.categoryCode || undefined,
    companyName: values.companyName || undefined,
    status: values.status,
  });

  return (
    <div className="catalog" data-has-detail={productId ? 'true' : undefined}>
      <section className="catalog__list page" aria-label="保單查詢">
        <SearchBox
          label="搜尋商品"
          placeholder="商品名稱、公司或商品代碼"
          initialValue={keyword}
          onSubmit={(text) => update({ q: text })}
        />
        <ProductFilters
          options={options}
          values={values}
          onChange={(patch) => update({ category: patch.categoryCode ?? values.categoryCode, company: patch.companyName ?? values.companyName, status: patch.status ?? values.status })}
        />
        {search.status === 'success' && search.items.some((item) => item.sample) && (
          <MockDataNote text="商品為虛構示範；真實商品尚待從官方來源登錄" />
        )}

        {search.status === 'loading' && <LoadingState label="正在查詢商品…" rows={4} />}
        {search.status === 'error' && <ErrorState error={search.error} onRetry={search.reload} />}
        {search.status === 'success' && search.items.length === 0 && (
          <EmptyState
            title={values.companyName ? '尚未收錄這家公司的商品' : '找不到符合的商品'}
            text={
              values.companyName
                ? '公司名單來自官方開放資料；商品與條款需從保發中心「保險商品查詢」等官方來源人工取得後登錄，目前尚未收錄。'
                : '請換個關鍵字，或放寬險種、公司與銷售狀態條件。'
            }
            action={
              <Button variant="secondary" size="sm" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                清除條件
              </Button>
            }
          />
        )}
        {search.status === 'success' && search.items.length > 0 && (
          <>
            <p className="muted small" role="status">
              共 {search.total} 項商品
            </p>
            <ProductList items={search.items} categories={options?.categories ?? []} selectedId={productId} search={params.toString() ? `?${params}` : ''} />
            {search.hasMore && (
              <Button variant="secondary" onClick={search.loadMore} disabled={search.loadingMore}>
                {search.loadingMore ? '載入中…' : '載入更多'}
              </Button>
            )}
          </>
        )}
      </section>

      <section className="catalog__detail" aria-label="商品詳情">
        {productId ? (
          <Outlet />
        ) : (
          <div className="catalog__placeholder">
            <EmptyState icon="doc" title="選擇一項商品" text="在左側點選商品，即可在這裡查看版本、條款文件與適用日期。" />
          </div>
        )}
      </section>
    </div>
  );
}
