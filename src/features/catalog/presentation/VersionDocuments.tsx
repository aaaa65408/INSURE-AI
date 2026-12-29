import { Link } from 'react-router-dom';
import { catalogService } from '@features/catalog/data/catalogContainer';
import type { HistoricalProductVersion, ProductHistoryGap } from '@features/catalog/domain/historicalVersion';
import { DOCUMENT_TYPE, gapAware, REVIEW_STATUS } from '@features/catalog/presentation/catalogLabels';
import { useAsync } from '@shared/hooks/useAsync';
import { routes } from '@shared/navigation/routes';
import { Icon } from '@shared/ui/Icon';
import { DefList } from '@shared/ui/Pieces';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Tag, VerifiedTag } from '@shared/ui/Tag';
import { formatPeriod } from '@shared/utils/format';

interface VersionDocumentsProps {
  version: HistoricalProductVersion;
  gaps: readonly ProductHistoryGap[];
}

/** Right pane of the product detail: facts and documents of the selected version. */
export function VersionDocuments({ version, gaps }: VersionDocumentsProps) {
  const documents = useAsync(
    (signal) => catalogService.listDocuments(version.productId, version.productVersionId, signal),
    [version.productId, version.productVersionId],
  );
  const reference = gapAware(version.regulatoryReference, gaps, 'regulatoryReference', version.productVersionId);
  const wording = gapAware(
    version.wordingEffectiveFrom && formatPeriod(version.wordingEffectiveFrom, version.wordingEffectiveTo),
    gaps,
    'wordingEffectiveFrom',
    version.productVersionId,
  );

  return (
    <div className="stack stack--sm">
      <h3 className="card__title">版本 {version.versionLabel}</h3>
      <DefList
        items={[
          { term: '條款適用期間', value: wording.note ? `${wording.text}（${wording.note}）` : wording.text, gap: wording.gap },
          { term: '銷售期間', value: formatPeriod(version.salesStartDate, version.salesEndDate), gap: !version.salesStartDate },
          { term: '備查文號', value: reference.note ? `${reference.text}（${reference.note}）` : reference.text, gap: reference.gap },
          { term: '審核狀態', value: REVIEW_STATUS[version.reviewStatus].label },
        ]}
      />
      <h4 className="small" style={{ fontWeight: 700, marginTop: 4 }}>
        條款文件
      </h4>
      <AsyncView
        state={documents.state}
        onRetry={documents.reload}
        loadingRows={2}
        loadingLabel="正在載入條款文件…"
        isEmpty={(items) => items.length === 0}
        empty={<EmptyState icon="doc" title="查無資料" text="此版本目前沒有可提供的條款文件。" />}
      >
        {(items) => (
          <ul className="list">
            {items.map((document) => {
              const body = (
                <>
                  <span className="list-row__icon">
                    <Icon name="doc" size={18} />
                  </span>
                  <span className="list-row__main">
                    <span className="list-row__title">{document.title}</span>
                    <span className="list-row__sub">
                      {DOCUMENT_TYPE[document.documentType]} · {document.pageCount === null ? '頁數未知' : `共 ${document.pageCount} 頁`}
                      {document.readable ? '' : ' · 尚無可閱讀的條款內容'}
                    </span>
                    <span className="row row--wrap" style={{ marginTop: 4 }}>
                      <VerifiedTag verified={document.reviewed} />
                      {document.licenseRestricted && <Tag tone="warn">授權限制</Tag>}
                    </span>
                  </span>
                  {document.readable && <Icon name="chevronRight" size={16} className="muted" />}
                </>
              );
              return (
                <li key={document.id}>
                  {document.readable ? (
                    <Link className="list-row" to={routes.clauses(document.id)}>
                      {body}
                    </Link>
                  ) : (
                    <div className="list-row">{body}</div>
                  )}
                  {document.officialPdfUrl && (
                    <a className="small" href={document.officialPdfUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
                      開啟官方 PDF
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </AsyncView>
    </div>
  );
}
