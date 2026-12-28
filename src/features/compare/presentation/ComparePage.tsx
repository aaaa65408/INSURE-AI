import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { basketStore, compareDirectory, compareProducts } from '@features/compare/data/compareContainer';
import { basketBlocker, type Basket } from '@features/compare/domain/basket';
import type { PremiumConditions } from '@features/compare/domain/comparisonModels';
import { BasketEditor } from '@features/compare/presentation/BasketEditor';
import { ComparisonCards, ComparisonTable } from '@features/compare/presentation/ComparisonResultView';
import { PremiumForm } from '@features/compare/presentation/PremiumForm';
import { useAsync } from '@shared/hooks/useAsync';
import { useMediaQuery } from '@shared/hooks/useMediaQuery';
import { routes } from '@shared/navigation/routes';
import { BookmarkButton } from '@shared/ui/Actions';
import { Button } from '@shared/ui/Button';
import { DisclaimerBar, MockDataNote } from '@shared/ui/Content';
import { AsyncView } from '@shared/ui/States';
import { useToast } from '@shared/ui/Toast';
import { useStore } from '@shared/utils/createStore';
import '@features/compare/presentation/compare.css';

/** 商品比較: basket, optional premium conditions, then a neutral item-by-item comparison. */
export function ComparePage() {
  const basket = useStore(basketStore);
  const [params, setParams] = useSearchParams();
  const [premium, setPremium] = useState<PremiumConditions | null>(null);
  const [running, setRunning] = useState<Basket | null>(null);
  // The table needs room for a label column plus one column per product.
  const wide = useMediaQuery('(min-width: 900px)');
  const toast = useToast();
  const shared = params.get('products');

  // A saved comparison link (?products=a,b) loads those products into the basket.
  useEffect(() => {
    if (!shared) return undefined;
    const controller = new AbortController();
    compareDirectory.describe(shared.split(','), controller.signal).then(
      (products) => {
        const loaded = products.map((product) => ({
          productId: product.productId,
          productName: product.productName,
          companyName: product.companyName,
          versionId: product.versions[0]?.versionId ?? null,
          versionLabel: product.versions[0]?.versionLabel ?? null,
        }));
        basketStore.set(loaded);
        setRunning(basketBlocker(loaded) ? null : loaded);
        setParams(new URLSearchParams(), { replace: true });
        toast('已載入收藏的比較');
      },
      () => undefined,
    );
    return () => controller.abort();
  }, [shared]);

  const blocker = basketBlocker(basket);
  const basketKey = basket.map((item) => `${item.productId}:${item.versionId ?? ''}`).join('|');
  const runKey = running?.map((item) => `${item.productId}:${item.versionId ?? ''}`).join('|') ?? '';
  const stale = running !== null && runKey !== basketKey;

  const comparison = useAsync(
    (signal) => (running ? compareProducts.execute(running, premium, signal) : Promise.resolve(null)),
    [runKey, JSON.stringify(premium)],
  );

  return (
    <div className="page compare-page">
      <DisclaimerBar>比較只呈現條款依據上的異同，不代表任何商品較佳；保費未經核實不會顯示。</DisclaimerBar>

      <section className="card stack stack--sm" aria-label="比較籃">
        <h2 className="card__title">比較籃（{basket.length}）</h2>
        <BasketEditor basket={basket} />
        {basket.length > 0 && (
          <>
            <Button disabled={blocker !== null} onClick={() => setRunning(basket)}>
              {stale ? '重新比較' : '開始比較'}
            </Button>
            {blocker && (
              <p className="muted small" role="status">
                {blocker}
              </p>
            )}
          </>
        )}
      </section>

      <details className="card compare-premium">
        <summary>保費條件（選填）{premium ? '：已套用' : ''}</summary>
        <p className="muted small">輸入年齡、性別、職業類別及繳費方式後才會查詢保費；沒有經核實的費率時不會顯示任何金額。</p>
        <PremiumForm value={premium} onChange={setPremium} />
      </details>

      {running && (
        <section className="stack stack--sm" aria-label="比較結果">
          <div className="row row--between">
            <h2 className="compare-heading">比較結果</h2>
            <BookmarkButton
              variant="outlined"
              target={{
                kind: 'comparison',
                refId: running.map((item) => item.productId).sort().join(','),
                title: `${running.map((item) => item.productName).join('、')} 比較`,
                subtitle: running.map((item) => `${item.companyName} ${item.versionLabel ?? ''}`).join('、'),
                route: `${routes.compare}?products=${running.map((item) => item.productId).join(',')}`,
              }}
            />
          </div>
          <MockDataNote text="示範比較資料，尚未連接正式的條款比較服務" />
          <AsyncView state={comparison.state} onRetry={comparison.reload} loadingLabel="正在比較條款依據…" loadingRows={4}>
            {(result) =>
              result && (
                <>
                  {wide ? <ComparisonTable result={result} /> : <ComparisonCards result={result} />}
                  <div>
                    <h3 className="small" style={{ fontWeight: 700, marginBottom: 6 }}>
                      比較限制
                    </h3>
                    <ul className="bullets">
                      {result.limitations.map((limitation) => (
                        <li key={limitation}>{limitation}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )
            }
          </AsyncView>
        </section>
      )}
    </div>
  );
}
