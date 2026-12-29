import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { catalogService, isCatalogMock } from '@features/catalog/data/catalogContainer';
import { ProductSummaryCard } from '@features/catalog/presentation/ProductSummaryCard';
import { VersionDocuments } from '@features/catalog/presentation/VersionDocuments';
import { VersionLookupForm, type LookupResult } from '@features/catalog/presentation/VersionLookupForm';
import { VersionResolutionPanel } from '@features/catalog/presentation/VersionResolutionPanel';
import { VersionTimeline } from '@features/catalog/presentation/VersionTimeline';
import { useAsync } from '@shared/hooks/useAsync';
import { routes } from '@shared/navigation/routes';
import { useActivityLog } from '@shared/ports/activityLog';
import { ButtonLink } from '@shared/ui/Button';
import { MockDataNote } from '@shared/ui/Content';
import { AsyncView, EmptyState } from '@shared/ui/States';

/** 商品詳情: basics, find version by date, version timeline and the version's documents. */
export function ProductDetailPage() {
  const { productId = '' } = useParams();
  const overview = useAsync((signal) => catalogService.loadOverview(productId, signal), [productId]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lookup, setLookup] = useState<LookupResult | null>(null);
  const activity = useActivityLog();
  const loaded = overview.state.status === 'success' ? overview.state.data : null;

  useEffect(() => {
    setSelectedId(loaded?.versions[0]?.productVersionId ?? null);
    if (!loaded) return;
    activity.record({
      kind: 'product',
      refId: loaded.detail.id,
      title: loaded.detail.productName,
      company: loaded.detail.company.name,
      versionLabel: loaded.versions[0]?.versionLabel,
      tag: loaded.detail.category.name,
      route: routes.product(loaded.detail.id),
    });
    // Record once per loaded product.
  }, [loaded?.detail.id]);

  return (
    <div className="page product-detail">
      {isCatalogMock && <MockDataNote text="示範商品與示範版本，保險公司為虛構" />}
      <AsyncView
        state={overview.state}
        onRetry={overview.reload}
        loadingLabel="正在載入商品資料…"
        isEmpty={(data) => data === null}
        empty={
          <EmptyState
            icon="doc"
            title="找不到此商品"
            text="商品不存在，或尚未通過核實。"
            action={
              <ButtonLink variant="secondary" size="sm" to={routes.catalog}>
                回到保單查詢
              </ButtonLink>
            }
          />
        }
      >
        {(data) => {
          if (!data) return null;
          const selected = data.versions.find((version) => version.productVersionId === selectedId) ?? null;
          return (
            <>
              <ProductSummaryCard overview={data} />

              <section className="card stack stack--sm" aria-label="依日期找適用版本">
                <h2 className="card__title">依日期找適用版本</h2>
                <p className="muted small">輸入契約起始日或事故日期，找出當時適用的條款版本。</p>
                <VersionLookupForm productId={data.detail.id} onResult={setLookup} />
                {lookup && (
                  <VersionResolutionPanel
                    resolution={lookup.resolution}
                    chosenId={selectedId}
                    onChoose={(version) => setSelectedId(version.productVersionId)}
                  />
                )}
              </section>

              <section className="card" aria-label="版本與條款文件">
                <h2 className="card__title" style={{ marginBottom: 12 }}>
                  版本時間軸
                </h2>
                {data.versions.length === 0 ? (
                  <EmptyState icon="clock" title="查無版本資料" text="此商品目前沒有已登錄的條款版本。" />
                ) : (
                  <div className="product-versions">
                    <VersionTimeline versions={data.versions} selectedId={selectedId} onSelect={setSelectedId} />
                    {selected && <VersionDocuments version={selected} gaps={data.gaps} />}
                  </div>
                )}
              </section>
            </>
          );
        }}
      </AsyncView>
    </div>
  );
}
