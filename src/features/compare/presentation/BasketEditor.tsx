import { useEffect } from 'react';
import { basketStore, compareDirectory } from '@features/compare/data/compareContainer';
import { BASKET_MAX, removeFromBasket, setBasketVersion, type Basket } from '@features/compare/domain/basket';
import { useAsync } from '@shared/hooks/useAsync';
import { routes } from '@shared/navigation/routes';
import { ButtonLink, IconButton } from '@shared/ui/Button';
import { EmptyState } from '@shared/ui/States';

/** Basket contents: remove products and choose the version of each. */
export function BasketEditor({ basket }: { basket: Basket }) {
  const ids = basket.map((item) => item.productId).join(',');
  const directory = useAsync((signal) => compareDirectory.describe(ids ? ids.split(',') : [], signal), [ids]);
  const versionsOf = (productId: string) =>
    directory.state.status === 'success' ? (directory.state.data.find((item) => item.productId === productId)?.versions ?? []) : [];

  // A product added without a version starts on its newest listed version; the user can change it.
  const loaded = directory.state.status === 'success' ? directory.state.data : null;
  useEffect(() => {
    if (!loaded) return;
    for (const item of basketStore.get()) {
      const first = loaded.find((product) => product.productId === item.productId)?.versions[0];
      if (!item.versionId && first) {
        basketStore.set((current) => setBasketVersion(current, item.productId, first.versionId, first.versionLabel));
      }
    }
  }, [loaded]);

  if (basket.length === 0) {
    return (
      <EmptyState
        icon="scale"
        title="比較籃是空的"
        text="在保單查詢或商品詳情點「加入比較」，至少加入 2 項商品。"
        action={
          <ButtonLink variant="secondary" size="sm" to={routes.catalog}>
            前往保單查詢
          </ButtonLink>
        }
      />
    );
  }

  return (
    <div className="stack stack--sm">
      <ul className="list" aria-label="比較籃內的商品">
        {basket.map((item) => {
          const versions = versionsOf(item.productId);
          return (
            <li key={item.productId} className="basket-item">
              <div className="grow">
                <p className="list-row__title">{item.productName}</p>
                <p className="list-row__sub">{item.companyName}</p>
              </div>
              <select
                className="select basket-item__version"
                aria-label={`${item.productName}的版本`}
                value={item.versionId ?? ''}
                disabled={directory.state.status === 'loading'}
                onChange={(event) => {
                  const version = versions.find((candidate) => candidate.versionId === event.target.value);
                  if (version) basketStore.set((current) => setBasketVersion(current, item.productId, version.versionId, version.versionLabel));
                }}
              >
                <option value="">{directory.state.status === 'loading' ? '載入版本…' : versions.length ? '選擇版本' : '查無版本資料'}</option>
                {versions.map((version) => (
                  <option key={version.versionId} value={version.versionId}>
                    版本 {version.versionLabel}
                  </option>
                ))}
              </select>
              <IconButton
                icon="close"
                label={`從比較籃移除：${item.productName}`}
                onClick={() => basketStore.set((current) => removeFromBasket(current, item.productId))}
              />
            </li>
          );
        })}
      </ul>
      {directory.state.status === 'error' && (
        <p className="field__error" role="alert">
          無法載入版本清單。{' '}
          <button type="button" style={{ textDecoration: 'underline' }} onClick={directory.reload}>
            重試
          </button>
        </p>
      )}
      {basket.length < BASKET_MAX && (
        <ButtonLink variant="ghost" size="sm" icon="plus" to={routes.catalog}>
          再加入商品（最多 {BASKET_MAX} 項）
        </ButtonLink>
      )}
    </div>
  );
}
