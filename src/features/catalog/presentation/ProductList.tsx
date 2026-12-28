import { Link } from 'react-router-dom';
import type { CategoryOption, ProductListItem } from '@features/catalog/domain/catalogModels';
import { SALES_STATE } from '@features/catalog/presentation/catalogLabels';
import { routes } from '@shared/navigation/routes';
import { AddToCompareButton } from '@shared/ui/Actions';
import { Tag } from '@shared/ui/Tag';
import { formatPeriod } from '@shared/utils/format';

interface ProductListProps {
  items: readonly ProductListItem[];
  categories: readonly CategoryOption[];
  selectedId?: string;
  /** Current list query, kept on the link so the list survives opening a product. */
  search: string;
}

export function ProductList({ items, categories, selectedId, search }: ProductListProps) {
  const categoryName = (code: string) => categories.find((category) => category.code === code)?.name ?? code;

  return (
    <ul className="product-list" aria-label="查詢結果">
      {items.map((item) => {
        const sales = SALES_STATE[item.status];
        return (
          <li key={item.id} className="product-row" data-selected={item.id === selectedId || undefined}>
            <Link
              className="product-row__link"
              to={{ pathname: routes.product(item.id), search }}
              aria-current={item.id === selectedId ? 'true' : undefined}
            >
              <span className="product-row__name">{item.productName}</span>
              <span className="product-row__meta">
                {item.companyName}
                {item.productCode ? ` · 代碼 ${item.productCode}` : ''}
              </span>
              <span className="product-row__meta">
                版本 {item.currentVersionLabel ?? '未知'} · 適用 {formatPeriod(item.effectiveFrom, item.effectiveTo)}
              </span>
              <span className="product-row__tags">
                <Tag>{categoryName(item.categoryCode)}</Tag>
                <Tag tone={sales.tone}>{sales.label}</Tag>
                <span className="product-row__source">來源：{item.sourceLabel}</span>
              </span>
            </Link>
            <div className="product-row__action">
              <AddToCompareButton
                size="sm"
                candidate={{ productId: item.id, productName: item.productName, companyName: item.companyName }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
