import { CLAIM_STEPS, emptyFacts, type ClaimDraft, type ClaimStatus } from '@features/claims/domain/claimModels';
import type { Tone } from '@shared/ui/Tag';

export const CLAIM_STATUS: Record<ClaimStatus, { label: string; tone: Tone }> = {
  potentially_eligible: { label: '可能符合', tone: 'ok' },
  not_eligible_on_known_facts: { label: '可能不符合', tone: 'bad' },
  insufficient_information: { label: '資料不足', tone: 'neutral' },
  requires_human_review: { label: '需要人工確認', tone: 'warn' },
};

export function newDraft(id: string, now: string): ClaimDraft {
  return { id, title: '', step: 1, picked: null, facts: emptyFacts(), selectedConditionKeys: [], documents: [], result: null, updatedAt: now };
}

/** Any change to the inputs invalidates a previous result. */
export function patchDraft(draft: ClaimDraft, patch: Partial<ClaimDraft>, now: string): ClaimDraft {
  const inputsChanged = ['picked', 'facts', 'selectedConditionKeys', 'documents'].some((key) => key in patch);
  return { ...draft, ...patch, result: 'result' in patch ? (patch.result ?? null) : inputsChanged ? null : draft.result, updatedAt: now };
}

/** Why the user cannot leave a step yet; null when the step is complete. */
export function stepBlocker(draft: ClaimDraft, step: number): string | null {
  if (step === 1) {
    if (!draft.title.trim()) return '請輸入案件名稱。';
    if (!draft.picked) return '請選擇商品，並依日期找到適用版本。';
  }
  if (step === 2) {
    if (!draft.facts.diagnosis.trim()) return '請輸入疾病或事故內容。';
    if (!draft.facts.eventDate) return '請輸入事故日期。';
  }
  if (step === 3 && draft.selectedConditionKeys.length === 0) return '請至少選擇一項條款。';
  return null;
}

export interface DraftSummary {
  label: string;
  tone: Tone;
  hint: string;
  finished: boolean;
}

/** Status shown on lists and on the home card. */
export function summarizeDraft(draft: ClaimDraft): DraftSummary {
  if (draft.result) {
    const status = CLAIM_STATUS[draft.result.status];
    return { ...status, hint: draft.result.summary, finished: true };
  }
  const needsCertificate =
    draft.step >= 3 && !draft.documents.some((document) => document.documentType === 'diagnosis_certificate');
  if (needsCertificate) return { label: '資料不足', tone: 'neutral', hint: '缺少診斷證明書', finished: false };
  return { label: '進行中', tone: 'brand', hint: `下一步：${CLAIM_STEPS[draft.step - 1]}`, finished: false };
}

export const inProgress = (drafts: readonly ClaimDraft[]): ClaimDraft[] => drafts.filter((draft) => !draft.result);
