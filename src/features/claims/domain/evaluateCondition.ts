import type { ClaimDraft, ConditionResult, PolicyCondition } from '@features/claims/domain/claimModels';

const DAY_MS = 86_400_000;
export const WAITING_DAYS = 30;

const hasDocument = (draft: ClaimDraft, type: string) => draft.documents.some((document) => document.documentType === type);

const result = (
  condition: PolicyCondition,
  outcome: ConditionResult['outcome'],
  explanation: string,
  missingFacts: string[] = [],
): ConditionResult => ({ conditionKey: condition.key, outcome, explanation, evidence: condition.source, missingFacts });

/**
 * Prototype evaluation of one condition against the entered facts.
 * Unknown facts stay unknown: nothing is assumed in the customer's favour or against them.
 */
export function evaluateCondition(condition: PolicyCondition, draft: ClaimDraft): ConditionResult {
  const { facts } = draft;
  if (!condition.reviewed) {
    return result(condition, 'unknown', '此條款尚未通過審核，不能作為判斷依據。', ['已核實的條款內容']);
  }

  switch (condition.type) {
    case 'waiting_period': {
      if (facts.claimType === 'accident') return result(condition, 'not_applicable', '意外傷害事故不適用疾病等待期間。');
      const missing = [!facts.contractStartDate && '契約起始日', !facts.eventDate && '事故日期'].filter(Boolean) as string[];
      if (missing.length > 0) return result(condition, 'unknown', '缺少日期，無法計算是否已過等待期間。', missing);
      const days = Math.floor((Date.parse(facts.eventDate) - Date.parse(facts.contractStartDate)) / DAY_MS);
      return days >= WAITING_DAYS
        ? result(condition, 'potentially_satisfied', `事故日距契約起始日 ${days} 日，已超過 ${WAITING_DAYS} 日等待期間。`)
        : result(condition, 'not_satisfied', `事故日距契約起始日 ${days} 日，仍在 ${WAITING_DAYS} 日等待期間內。`);
    }
    case 'hospitalization': {
      if (facts.claimType === 'outpatient') return result(condition, 'not_applicable', '本次為門診，不適用住院給付條件。');
      if (facts.hospitalDays === null) return result(condition, 'unknown', '未提供住院天數。', ['住院天數']);
      return facts.hospitalDays >= 1
        ? result(condition, 'potentially_satisfied', `已填寫住院 ${facts.hospitalDays} 日。`)
        : result(condition, 'not_satisfied', '住院天數為 0 日，不符合住院治療的條件。');
    }
    case 'procedure_definition': {
      if (facts.hadSurgery === 'no') return result(condition, 'not_applicable', '本次未接受手術。');
      if (facts.hadSurgery === 'unsure') return result(condition, 'unknown', '尚未確認是否接受手術。', ['是否接受手術']);
      return hasDocument(draft, 'surgery_record')
        ? result(condition, 'potentially_satisfied', '已提供手術紀錄；仍需核對手術是否列於條款的手術項目表。')
        : result(condition, 'unknown', '缺少手術紀錄，無法核對手術項目。', ['手術名稱及手術紀錄']);
    }
    case 'exclusion': {
      if (facts.preExisting === 'unsure') return result(condition, 'unknown', '尚未確認是否為投保前已存在的疾病。', ['是否為投保前已存在的疾病']);
      return facts.preExisting === 'yes'
        ? result(condition, 'not_satisfied', '已知為投保前已存在的疾病，可能落入除外責任。')
        : result(condition, 'potentially_satisfied', '依填寫內容，非投保前已存在的疾病。');
    }
    case 'required_document':
      return hasDocument(draft, 'diagnosis_certificate')
        ? result(condition, 'potentially_satisfied', '已附診斷證明書。')
        : result(condition, 'unknown', '尚未提供診斷證明書。', ['診斷證明書']);
    default:
      return facts.diagnosis.trim()
        ? result(condition, 'unknown', '需人工核對診斷是否符合條款定義。', ['醫師診斷內容與條款定義的對照'])
        : result(condition, 'unknown', '未填寫診斷或事故內容。', ['診斷或事故內容']);
  }
}
