import { useSearchParams } from 'react-router-dom';
import { searchRepository } from '@features/search/data/MockSearchRepository';
import { totalHits, type GlobalSearchResult, type SearchTab } from '@features/search/domain/searchModels';
import { ClauseResult, ConceptResult, ProductResult } from '@features/search/presentation/SearchResults';
import { useAsync } from '@shared/hooks/useAsync';
import { routes } from '@shared/navigation/routes';
import { ButtonLink } from '@shared/ui/Button';
import { MockDataNote } from '@shared/ui/Content';
import { SectionTitle } from '@shared/ui/Pieces';
import { SearchBox } from '@shared/ui/SearchBox';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Tabs } from '@shared/ui/Tabs';
import '@features/search/presentation/search.css';

const TABS: SearchTab[] = ['all', 'products', 'clauses', 'concepts'];
const PREVIEW = 3;

/** 全域搜尋結果: 全部／商品／條款／疾病, each hit with version, period, page, source and verified state. */
export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q')?.trim() ?? '';
  const requested = params.get('tab') as SearchTab | null;
  const tab: SearchTab = requested && TABS.includes(requested) ? requested : 'all';
  const search = useAsync<GlobalSearchResult | null>(
    (signal) => (query ? searchRepository.search(query, signal) : Promise.resolve(null)),
    [query],
  );

  const setTab = (next: SearchTab) => setParams({ q: query, ...(next === 'all' ? {} : { tab: next }) }, { replace: true });

  return (
    <div className="page">
      <SearchBox
        label="全域搜尋"
        placeholder="搜尋保單、條款、疾病…"
        initialValue={query}
        autoFocus={!query}
        onSubmit={(text) => setParams(text ? { q: text } : {})}
      />

      {!query ? (
        <EmptyState title="輸入關鍵字開始搜尋" text="可搜尋商品名稱、保險公司、條款內容、疾病或手術名稱與代碼。" />
      ) : (
        <AsyncView
          state={search.state}
          onRetry={search.reload}
          loadingLabel={`正在搜尋「${query}」…`}
          loadingRows={4}
          isEmpty={(result) => result === null || totalHits(result) === 0}
          empty={
            <EmptyState
              title={`找不到「${query}」的結果`}
              text="請檢查用字，或改用商品名稱、條款關鍵字、疾病正式名稱。也可以直接詢問 AI 助理。"
              action={
                <ButtonLink variant="secondary" size="sm" icon="chat" to={routes.assistant(query)}>
                  詢問 AI 助理
                </ButtonLink>
              }
            />
          }
        >
          {(result) => {
            if (!result) return null;
            const all = tab === 'all';
            const take = <T,>(items: T[]) => (all ? items.slice(0, PREVIEW) : items);
            const more = (count: number, target: SearchTab) =>
              all && count > PREVIEW ? { actionLabel: `全部 ${count} 筆`, actionTo: routes.search(query, target) } : {};
            return (
              <>
                <Tabs
                  label="搜尋結果分類"
                  value={tab}
                  onChange={setTab}
                  items={[
                    { id: 'all', label: '全部', count: totalHits(result) },
                    { id: 'products', label: '商品', count: result.products.length },
                    { id: 'clauses', label: '條款', count: result.clauses.length },
                    { id: 'concepts', label: '疾病', count: result.concepts.length },
                  ]}
                />
                <MockDataNote />

                {(all || tab === 'products') && result.products.length > 0 && (
                  <section aria-label="商品">
                    {all && <SectionTitle title="商品" {...more(result.products.length, 'products')} />}
                    <ul className="result-list">
                      {take(result.products).map((hit) => (
                        <ProductResult key={hit.productId} hit={hit} />
                      ))}
                    </ul>
                  </section>
                )}
                {(all || tab === 'clauses') && result.clauses.length > 0 && (
                  <section aria-label="條款">
                    {all && <SectionTitle title="條款" {...more(result.clauses.length, 'clauses')} />}
                    <ul className="result-list">
                      {take(result.clauses).map((hit) => (
                        <ClauseResult key={`${hit.documentId}-${hit.clauseId}`} hit={hit} />
                      ))}
                    </ul>
                  </section>
                )}
                {(all || tab === 'concepts') && result.concepts.length > 0 && (
                  <section aria-label="疾病與手術">
                    {all && <SectionTitle title="疾病與手術" {...more(result.concepts.length, 'concepts')} />}
                    <ul className="result-list">
                      {take(result.concepts).map((hit) => (
                        <ConceptResult key={hit.conceptId} hit={hit} />
                      ))}
                    </ul>
                  </section>
                )}
                {!all && result[tab].length === 0 && <EmptyState title="這個分類沒有結果" text="請切換到其他分類查看。" />}
              </>
            );
          }}
        </AsyncView>
      )}
    </div>
  );
}
