import { Link, useLocation } from 'react-router-dom';
import { basketStore } from '@features/compare/data/compareContainer';
import { BASKET_MIN, removeFromBasket } from '@features/compare/domain/basket';
import { routes } from '@shared/navigation/routes';
import { Icon } from '@shared/ui/Icon';
import { useStore } from '@shared/utils/createStore';
import '@features/compare/presentation/compare.css';

const PICKING_PATHS = [routes.catalog, '/search'];

/** 比較籃: floats above the bottom navigation on phones, sits in the sidebar on tablet and desktop. */
export function CompareTray({ placement }: { placement: 'floating' | 'sidebar' }) {
  const basket = useStore(basketStore);
  const { pathname } = useLocation();
  if (basket.length === 0 || pathname === routes.compare) return null;
  // On phones the basket floats only where products are picked, so it never covers other screens' controls.
  if (placement === 'floating' && !PICKING_PATHS.some((prefix) => pathname.startsWith(prefix))) return null;
  const ready = basket.length >= BASKET_MIN;

  return (
    <section className={`compare-tray compare-tray--${placement}`} aria-label="比較籃">
      <div className="compare-tray__head">
        <Icon name="scale" size={18} />
        <span>
          比較籃 <b>{basket.length}</b> 項
        </span>
      </div>
      {placement === 'sidebar' && (
        <ul className="compare-tray__items">
          {basket.map((item) => (
            <li key={item.productId}>
              <span className="truncate">{item.productName}</span>
              <button
                type="button"
                aria-label={`從比較籃移除：${item.productName}`}
                onClick={() => basketStore.set((current) => removeFromBasket(current, item.productId))}
              >
                <Icon name="close" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Link className="compare-tray__go" to={routes.compare}>
        {ready ? '開始比較' : `再選 ${BASKET_MIN - basket.length} 項`}
      </Link>
    </section>
  );
}
