import { Link } from 'react-router-dom';
import type { ConceptHit, ProductHit, SearchEvidence } from '@features/search/domain/searchModels';
import { routes } from '@shared/navigation/routes';
import { AddToCompareButton } from '@shared/ui/Actions';
import { Tag, VerifiedTag } from '@shared/ui/Tag';
import { formatPeriod } from '@shared/utils/format';

export function ProductResult({ hit }: { hit: ProductHit }) {
  return (
    <li className="result">
      <Link className="result__link" to={routes.product(hit.productId)}>
        <span className="result__kind">商品</span>
        <span className="result__title">{hit.productName}</span>
        <span className="result__meta">
          {hit.companyName} · 版本 {hit.versionLabel ?? '未知'} · 適用 {formatPeriod(hit.effectiveFrom, hit.effectiveTo)}
        </span>
        <span className="result__tags">
          <VerifiedTag verified={hit.verified} />
          {hit.discontinued && <Tag tone="neutral">已停售</Tag>}
          <span className="result__source">來源：{hit.sourceLabel}</span>
        </span>
      </Link>
      <AddToCompareButton size="sm" candidate={{ productId: hit.productId, productName: hit.productName, companyName: hit.companyName }} />
    </li>
  );
}

/** Opens the clause reader positioned on the clause. */
export function ClauseResult({ hit }: { hit: SearchEvidence }) {
  return (
    <li className="result">
      <Link className="result__link" to={routes.clauses(hit.documentId, hit.clauseId)}>
        <span className="result__kind">條款</span>
        <span className="result__title">
          {hit.clauseCode} {hit.clauseTitle}
        </span>
        <span className="result__excerpt">{hit.excerpt}</span>
        <span className="result__meta">
          {hit.productName} · {hit.companyName} · 版本 {hit.versionLabel} · 適用 {formatPeriod(hit.effectiveFrom, hit.effectiveTo)}
        </span>
        <span className="result__tags">
          <Tag>第 {hit.pageNumber} 頁</Tag>
          <VerifiedTag verified={hit.verified} />
          <span className="result__source">來源：{hit.documentTitle}</span>
        </span>
      </Link>
    </li>
  );
}

export function ConceptResult({ hit }: { hit: ConceptHit }) {
  return (
    <li className="result">
      <Link className="result__link" to={routes.medical(hit.name)}>
        <span className="result__kind">{hit.type === 'disease' ? '疾病' : '手術'}</span>
        <span className="result__title">{hit.name}</span>
        <span className="result__meta">
          {hit.matchedName !== hit.name ? `符合：${hit.matchedName} · ` : ''}
          代碼候選：{hit.codes.join('、')}
        </span>
        <span className="result__tags">
          <VerifiedTag verified={hit.verified} />
          {hit.codes.length > 1 && <Tag tone="warn">對應不明確</Tag>}
          <span className="result__source">來源：{hit.sourceLabel}</span>
        </span>
      </Link>
    </li>
  );
}
