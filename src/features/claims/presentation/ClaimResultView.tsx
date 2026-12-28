import { CLAIM_STATUS } from '@features/claims/application/claimDrafts';
import type { ClaimAnalysisResult, PolicyCondition } from '@features/claims/domain/claimModels';
import { CONDITION_TYPE, OUTCOME } from '@features/claims/presentation/claimLabels';
import { routes } from '@shared/navigation/routes';
import { CitationCard, DisclaimerBar } from '@shared/ui/Content';
import { Tag } from '@shared/ui/Tag';

interface ResultProps {
  result: ClaimAnalysisResult;
  conditions: readonly PolicyCondition[];
  productName: string;
  versionLabel: string;
}

/** Step 5. Always labelled as not being the insurer's formal claim decision. */
export function ClaimResultView({ result, conditions, productName, versionLabel }: ResultProps) {
  const status = CLAIM_STATUS[result.status];

  return (
    <div className="stack">
      <DisclaimerBar>非保險公司正式理賠決定。以下為 AI 依已知事實所做的條件分析，僅供業務員參考。</DisclaimerBar>

      <section className={`claim-result claim-result--${status.tone}`} aria-label="分析結果">
        <p className="claim-result__status">{status.label}</p>
        <p>{result.summary}</p>
      </section>

      <section aria-label="各項條件">
        <h2 className="claim-heading">各項條件</h2>
        <ul className="stack stack--sm">
          {result.conditions.map((item) => {
            const condition = conditions.find((candidate) => candidate.key === item.conditionKey);
            const outcome = OUTCOME[item.outcome];
            return (
              <li key={item.conditionKey} className="card stack stack--sm">
                <div className="row row--between" style={{ alignItems: 'flex-start' }}>
                  <div className="grow">
                    <p className="muted small">{condition ? CONDITION_TYPE[condition.type] : '條件'}</p>
                    <p style={{ fontWeight: 500 }}>{condition?.description ?? item.conditionKey}</p>
                  </div>
                  <Tag tone={outcome.tone}>{outcome.label}</Tag>
                </div>
                <p className="small">{item.explanation}</p>
                {item.missingFacts.length > 0 && (
                  <div>
                    <p className="small" style={{ fontWeight: 700 }}>
                      缺少的事實資料
                    </p>
                    <ul className="bullets">
                      {item.missingFacts.map((fact) => (
                        <li key={fact}>{fact}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="citation-list">
                  {item.evidence.map((citation) => (
                    <CitationCard
                      key={citation.clauseId}
                      productName={productName}
                      versionLabel={versionLabel}
                      documentTitle={citation.documentTitle}
                      clauseCode={citation.clauseCode}
                      pageNumber={citation.pageNumber}
                      to={routes.clauses(citation.documentId, citation.clauseId)}
                    />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="建議補件清單">
        <h2 className="claim-heading">建議補件清單</h2>
        {result.requiredDocuments.length === 0 ? (
          <p className="muted small">依目前選取的條款，沒有需要補充的文件。</p>
        ) : (
          <ul className="list">
            {result.requiredDocuments.map((document) => (
              <li key={document.documentType} className="list-row">
                <span className="list-row__main">
                  <span className="list-row__title">{document.documentType}</span>
                  <span className="list-row__sub">原因：{document.reason}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="分析限制說明">
        <h2 className="claim-heading">分析限制說明</h2>
        <ul className="bullets">
          {result.limitations.map((limitation) => (
            <li key={limitation}>{limitation}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
