import type { ProductOverview } from '@features/catalog/application/CatalogService';
import { toSalesState } from '@features/catalog/domain/catalogModels';
import { gapAware, SALES_STATE } from '@features/catalog/presentation/catalogLabels';
import { isCatalogMock } from '@features/catalog/data/catalogContainer';
import { routes } from '@shared/navigation/routes';
import { AddToCompareButton, BookmarkButton } from '@shared/ui/Actions';
import { ButtonLink } from '@shared/ui/Button';
import { DefList, type DefItem } from '@shared/ui/Pieces';
import { Tag } from '@shared/ui/Tag';
import { formatDate } from '@shared/utils/format';

/** 基本資料 + actions. Missing facts are shown as 未知 / 查無資料 / 不適用. */
export function ProductSummaryCard({ overview }: { overview: ProductOverview }) {
  const { detail, gaps } = overview;
  const sales = SALES_STATE[toSalesState(detail.status)];
  const code = gapAware(detail.productCode, gaps, 'productCode');
  const firstDate = gapAware(detail.firstMarketDate && formatDate(detail.firstMarketDate), gaps, 'firstMarketDate');
  const lastDate = gapAware(detail.lastMarketDate && formatDate(detail.lastMarketDate), gaps, 'lastMarketDate');

  const items: DefItem[] = [
    { term: '保險公司', value: detail.company.name },
    { term: '商品代碼', value: code.text, gap: code.gap },
    { term: '險種', value: detail.category.name },
    { term: '銷售狀態', value: sales.label },
    { term: '開始銷售', value: firstDate.text, gap: firstDate.gap },
    { term: '停止銷售', value: lastDate.text, gap: lastDate.gap },
    { term: '資料來源', value: isCatalogMock ? '示範資料' : '已核實商品目錄' },
  ];

  return (
    <section className="card stack stack--sm" aria-label="基本資料">
      <div className="row row--between" style={{ alignItems: 'flex-start' }}>
        <div className="grow">
          <h2 className="page__title">{detail.productName}</h2>
          <div className="row row--wrap" style={{ marginTop: 6 }}>
            <Tag>{detail.category.name}</Tag>
            <Tag tone={sales.tone}>{sales.label}</Tag>
          </div>
        </div>
        <BookmarkButton
          variant="outlined"
          target={{
            kind: 'product',
            refId: detail.id,
            title: detail.productName,
            subtitle: detail.company.name,
            route: routes.product(detail.id),
          }}
        />
      </div>
      <DefList items={items} />
      <div className="product-actions">
        <AddToCompareButton
          candidate={{ productId: detail.id, productName: detail.productName, companyName: detail.company.name }}
        />
        <ButtonLink variant="secondary" icon="clipboard" to={routes.claimNew(detail.id)}>
          開始理賠分析
        </ButtonLink>
        <ButtonLink variant="secondary" icon="chat" to={routes.assistant(`${detail.productName}的保障範圍與等待期間是什麼？`)}>
          詢問 AI
        </ButtonLink>
      </div>
    </section>
  );
}
