import type { ClaimAnalysisResult, ConditionResult } from '@features/claims/domain/claimModels';

/** Same rule as packages/claims-analysis: any negative wins, then any unknown. */
export function aggregateResults(
  conditions: ConditionResult[],
  requiredDocuments: { documentType: string; reason: string }[],
  limitations: string[] = [],
): ClaimAnalysisResult {
  const hasNegative = conditions.some((item) => item.outcome === 'not_satisfied');
  const hasUnknown = conditions.some((item) => item.outcome === 'unknown');
  const status = hasNegative ? 'not_eligible_on_known_facts' : hasUnknown ? 'insufficient_information' : 'potentially_eligible';

  const summary =
    status === 'not_eligible_on_known_facts'
      ? '至少一項已核實條件未符合；這不是保險公司的正式拒賠決定。'
      : status === 'insufficient_information'
        ? '目前資料不足，不能形成可靠的理賠條件結論。'
        : '目前已檢查條件均未顯示不符合；仍不代表保險公司必然給付。';

  return { status, summary, conditions, requiredDocuments, limitations };
}

/** Conditions from clauses that were not reviewed cannot support a conclusion. */
export function requireHumanReview(result: ClaimAnalysisResult, unreviewedKeys: readonly string[]): ClaimAnalysisResult {
  if (unreviewedKeys.length === 0) return result;
  return {
    ...result,
    status: 'requires_human_review',
    summary: '分析引用了尚未通過審核的條款，需要人工確認後才能參考；這不是保險公司的正式理賠決定。',
  };
}
