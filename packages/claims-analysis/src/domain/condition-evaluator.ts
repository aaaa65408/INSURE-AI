import type { ClaimCase } from './claim-case';
import type { PolicyCondition } from './condition';
import type { ConditionResult } from './analysis-result';

export function evaluateCondition(condition: PolicyCondition, claim: ClaimCase): ConditionResult {
  if (!condition.reviewed) {
    return {
      conditionKey: condition.key,
      outcome: 'unknown',
      explanation: '此條件尚未完成人工核實，不能作為確定判斷。',
      evidence: condition.source,
      missingFacts: [condition.factKey ?? 'reviewed_policy_condition'],
    };
  }

  if (!condition.factKey) {
    return {
      conditionKey: condition.key,
      outcome: 'unknown',
      explanation: '條件尚未設定可驗證的案件事實。',
      evidence: condition.source,
      missingFacts: ['condition_fact_mapping'],
    };
  }

  const actual = claim.facts[condition.factKey];
  if (actual === undefined || actual === null || actual === '') {
    return {
      conditionKey: condition.key,
      outcome: 'unknown',
      explanation: `缺少案件資料：${condition.factKey}`,
      evidence: condition.source,
      missingFacts: [condition.factKey],
    };
  }

  if (condition.expectedValue === undefined) {
    return {
      conditionKey: condition.key,
      outcome: 'unknown',
      explanation: '此條件尚未定義可安全執行的比較規則，需人工判讀。',
      evidence: condition.source,
      missingFacts: ['human_interpretation'],
    };
  }

  const matched = actual === condition.expectedValue;
  return {
    conditionKey: condition.key,
    outcome: matched ? 'potentially_satisfied' : 'not_satisfied',
    explanation: matched
      ? '案件資料符合目前設定的條件；仍須檢查其他條款及證據。'
      : '案件資料未符合目前設定的條件；請確認資料與條款解讀是否正確。',
    evidence: condition.source,
    missingFacts: [],
  };
}
