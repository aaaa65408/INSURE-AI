import { claimAnalysis } from '@features/claims/data/claimsContainer';
import type { ClaimDraft } from '@features/claims/domain/claimModels';
import { CONDITION_TYPE } from '@features/claims/presentation/claimLabels';
import { useAsync } from '@shared/hooks/useAsync';
import { Notice } from '@shared/ui/Content';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Tag, VerifiedTag } from '@shared/ui/Tag';

interface StepProps {
  draft: ClaimDraft;
  onChange(patch: Partial<ClaimDraft>): void;
}

/** Step 3: choose which clauses of the selected version the analysis should check. */
export function StepClauses({ draft, onChange }: StepProps) {
  const { picked } = draft;
  const conditions = useAsync(
    (signal) => (picked ? claimAnalysis.loadConditions(picked, signal) : Promise.resolve([])),
    [picked?.versionId],
  );
  const selected = new Set(draft.selectedConditionKeys);

  const toggle = (key: string) => {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange({ selectedConditionKeys: [...next] });
  };

  if (!picked) return <Notice tone="warn">請先回到第一步選定商品與版本。</Notice>;

  return (
    <AsyncView
      state={conditions.state}
      onRetry={conditions.reload}
      loadingLabel="正在載入此版本的條款…"
      isEmpty={(items) => items.length === 0}
      empty={<EmptyState icon="doc" title="此版本沒有可分析的條款" text="條款尚未建檔，無法進行分析。" />}
    >
      {(items) => (
        <fieldset className="claim-clauses">
          <legend className="small muted">
            {picked.productName} 版本 {picked.versionLabel}，已選 {selected.size} / {items.length} 項
          </legend>
          {items.map((condition) => {
            const citation = condition.source[0];
            return (
              <label key={condition.key} className="claim-clause">
                <input type="checkbox" checked={selected.has(condition.key)} onChange={() => toggle(condition.key)} />
                <span className="grow">
                  <span className="row row--wrap">
                    <Tag>{CONDITION_TYPE[condition.type]}</Tag>
                    <VerifiedTag verified={condition.reviewed} />
                  </span>
                  <span className="claim-clause__text">{condition.description}</span>
                  {citation && (
                    <span className="muted small">
                      {citation.clauseCode} · 第 {citation.pageNumber} 頁 · {citation.documentTitle}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </fieldset>
      )}
    </AsyncView>
  );
}
