import type { ComparisonDimensionResult, ProductComparisonResult, ProductDimensionResult } from '@features/compare/domain/comparisonModels';
import { cellText, STATUS } from '@features/compare/presentation/compareLabels';
import { routes } from '@shared/navigation/routes';
import { CitationCard } from '@shared/ui/Content';
import { Tag } from '@shared/ui/Tag';

const StatusTag = ({ dimension }: { dimension: ComparisonDimensionResult }) => {
  const status = STATUS[dimension.overallStatus];
  return <Tag tone={status.tone}>{status.label}</Tag>;
};

function ProductCell({ product, showName }: { product: ProductDimensionResult; showName: boolean }) {
  const row = product.evidence[0];
  const source = row?.evidence[0];
  const text = cellText(row);
  return (
    <div className="compare-cell">
      {showName && (
        <p className="compare-cell__name">
          {product.productName} <span className="muted">· {product.versionLabel}</span>
        </p>
      )}
      <p className={text.known ? 'compare-cell__value' : 'muted'}>{text.value}</p>
      {text.detail && <p className="muted small">{text.detail}</p>}
      {source && source.pageNumber > 0 && (
        <CitationCard
          documentTitle={source.documentTitle}
          clauseCode={source.clauseCode}
          pageNumber={source.pageNumber}
          sourceLabel={source.reviewed ? '已核實條款' : '未核實條款'}
          to={routes.clauses(source.documentId, source.clauseId)}
        />
      )}
    </div>
  );
}

const Notes = ({ notes }: { notes: readonly string[] }) =>
  notes.length > 0 ? (
    <ul className="compare-notes">
      {notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  ) : null;

/** Tablet and desktop: one row per item, one column per product. */
export function ComparisonTable({ result }: { result: ProductComparisonResult }) {
  return (
    <div className="table-wrap">
      <table className="table compare-table">
        <caption className="sr-only">商品比較表</caption>
        <thead>
          <tr>
            <th scope="col">比較項目</th>
            {result.products.map((product) => (
              <th key={product.productVersionId} scope="col">
                {product.productName}
                <br />
                <span className="muted" style={{ fontWeight: 400 }}>
                  版本 {product.versionLabel}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.dimensions.map((dimension) => (
            <tr key={dimension.dimension}>
              <th scope="row">
                <span className="compare-table__label">{dimension.label}</span>
                <StatusTag dimension={dimension} />
                <Notes notes={dimension.notes} />
              </th>
              {dimension.products.map((product) => (
                <td key={product.productVersionId}>
                  <ProductCell product={product} showName={false} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Phones: one card per item with the products stacked inside. */
export function ComparisonCards({ result }: { result: ProductComparisonResult }) {
  return (
    <ul className="stack stack--sm">
      {result.dimensions.map((dimension) => (
        <li key={dimension.dimension} className="card stack stack--sm">
          <div className="row row--between">
            <h3 className="card__title">{dimension.label}</h3>
            <StatusTag dimension={dimension} />
          </div>
          <Notes notes={dimension.notes} />
          {dimension.products.map((product) => (
            <ProductCell key={product.productVersionId} product={product} showName />
          ))}
        </li>
      ))}
    </ul>
  );
}
