import { useState } from 'react';
import { catalogService } from '@features/catalog/data/catalogContainer';
import type { HistoricalProductVersion } from '@features/catalog/domain/historicalVersion';
import { VersionLookupForm, type LookupResult } from '@features/catalog/presentation/VersionLookupForm';
import { VersionResolutionPanel } from '@features/catalog/presentation/VersionResolutionPanel';
import { useAsync } from '@shared/hooks/useAsync';
import type { VersionPickerProps } from '@shared/ports/versionPicker';
import { Field } from '@shared/ui/Field';
import { AsyncView, EmptyState } from '@shared/ui/States';
import '@features/catalog/presentation/catalog.css';

/** Embeddable "choose product, then find its version by date" used by claim analysis. */
export function ProductVersionPicker({ picked, initialProductId, onPicked }: VersionPickerProps) {
  const products = useAsync((signal) => catalogService.search({ status: 'all' }, 0, signal), []);
  const [productId, setProductId] = useState(picked?.productId ?? initialProductId ?? '');
  const [lookup, setLookup] = useState<LookupResult | null>(null);

  return (
    <AsyncView
      state={products.state}
      onRetry={products.reload}
      loadingRows={2}
      loadingLabel="正在載入商品…"
      isEmpty={(page) => page.items.length === 0}
      empty={<EmptyState icon="doc" title="沒有可選擇的商品" />}
    >
      {(page) => {
        const product = page.items.find((item) => item.id === productId);
        const choose = (version: HistoricalProductVersion, result: LookupResult) => {
          if (!product) return;
          onPicked({
            productId: product.id,
            productName: product.productName,
            companyName: product.companyName,
            versionId: version.productVersionId,
            versionLabel: version.versionLabel,
            dateBasis: result.basis,
            date: result.date,
          });
        };
        const handleResult = (result: LookupResult | null) => {
          setLookup(result);
          if (result?.resolution.status === 'resolved' && result.resolution.selected) choose(result.resolution.selected, result);
          else onPicked(null);
        };
        return (
          <div className="stack stack--sm">
            <Field label="保險商品">
              {(props) => (
                <select
                  {...props}
                  className="select"
                  value={productId}
                  onChange={(event) => {
                    setProductId(event.target.value);
                    onPicked(null);
                  }}
                >
                  <option value="">請選擇商品</option>
                  {page.items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.companyName}｜{item.productName}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            {product && <VersionLookupForm productId={product.id} onResult={handleResult} />}
            {product && lookup && (
              <VersionResolutionPanel
                resolution={lookup.resolution}
                chosenId={picked?.versionId}
                chooseLabel="選擇此版本"
                onChoose={(version) => choose(version, lookup)}
              />
            )}
          </div>
        );
      }}
    </AsyncView>
  );
}
