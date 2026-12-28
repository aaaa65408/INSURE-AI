import { assessMapping, CODE_SYSTEM, type MatchType, type MedicalEntry } from '@features/medical/domain/medicalModels';
import { routes } from '@shared/navigation/routes';
import { CitationCard, Notice } from '@shared/ui/Content';
import { Tag, VerifiedTag } from '@shared/ui/Tag';

const MATCH: Record<MatchType, string> = {
  canonical: '正式名稱',
  synonym: '同義名稱',
  colloquial: '俗稱',
  historical: '舊稱',
  code: '代碼',
};

const TYPE = { disease: '疾病', procedure: '手術', finding: '檢查發現', other: '其他' } as const;

/** One concept with every candidate code and clause definition; nothing is picked for the user. */
export function MedicalEntryCard({ entry }: { entry: MedicalEntry }) {
  const assessment = assessMapping(entry);
  const { concept } = entry;

  return (
    <article className="card stack stack--sm" aria-labelledby={`${concept.id}-name`}>
      <header>
        <div className="row row--wrap">
          <h3 className="card__title" id={`${concept.id}-name`}>
            {concept.canonicalName}
          </h3>
          <Tag>{TYPE[concept.type]}</Tag>
          <VerifiedTag verified={concept.status === 'reviewed'} />
          {assessment.ambiguous && <Tag tone="warn">對應不明確</Tag>}
        </div>
        <p className="muted small">
          符合{MATCH[entry.matchType]}：{entry.matchedName}
          {entry.aliases.length > 0 && ` · 別名：${entry.aliases.join('、')}`}
        </p>
        {concept.description && <p className="small">{concept.description}</p>}
      </header>

      {assessment.ambiguous && (
        <Notice tone="warn">
          對應不明確：
          {[assessment.codeAmbiguous && '同一代碼系統有多個候選代碼', assessment.clauseAmbiguous && '有多個條款定義'].filter(Boolean).join('，且')}
          。以下列出所有候選，系統不會自動選擇；請依診斷書與保單版本確認。
        </Notice>
      )}

      <section aria-label="醫療代碼">
        <h4 className="medical__subtitle">醫療代碼（{assessment.activeCodes.length} 個候選）</h4>
        <ul className="list">
          {assessment.activeCodes.map((code) => (
            <li key={code.id} className="list-row">
              <span className="medical__code">{code.code}</span>
              <span className="list-row__main">
                <span className="list-row__title">{code.displayName}</span>
                <span className="list-row__sub">{CODE_SYSTEM[code.codeSystemId] ?? code.codeSystemId}</span>
              </span>
              <VerifiedTag verified={code.status === 'reviewed'} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="相關保險條款對照">
        <h4 className="medical__subtitle">相關保險條款對照（{entry.mappings.length}）</h4>
        {entry.mappings.length === 0 ? (
          <p className="muted small">查無資料。目前沒有與此項目對照的條款定義。</p>
        ) : (
          <ul className="stack stack--sm">
            {entry.mappings.map((mapping) => (
              <li key={`${mapping.documentId}-${mapping.clauseId}`} className="medical__mapping">
                <div className="row row--wrap">
                  <VerifiedTag verified={mapping.status === 'reviewed'} />
                  {mapping.status === 'candidate' && <span className="muted small">候選對照，僅供查找線索</span>}
                </div>
                <p className="small">{mapping.definitionSummary}</p>
                <CitationCard
                  productName={mapping.productName}
                  versionLabel={mapping.versionLabel}
                  documentTitle={`保單條款（${mapping.versionLabel}）`}
                  clauseCode={mapping.clauseCode}
                  pageNumber={mapping.pageNumber}
                  to={routes.clauses(mapping.documentId, mapping.clauseId)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
