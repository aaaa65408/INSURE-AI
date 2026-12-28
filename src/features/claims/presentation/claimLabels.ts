import type { ClaimDocumentType, ClaimType, ConditionOutcome, ConditionType, TriState } from '@features/claims/domain/claimModels';
import type { Tone } from '@shared/ui/Tag';

export const CONDITION_TYPE: Record<ConditionType, string> = {
  diagnosis_definition: '疾病定義',
  procedure_definition: '手術定義',
  hospitalization: '住院條件',
  waiting_period: '等待期間',
  exclusion: '除外責任',
  benefit_limit: '給付限制',
  required_document: '申請文件',
  other: '其他',
};

export const OUTCOME: Record<ConditionOutcome, { label: string; tone: Tone }> = {
  potentially_satisfied: { label: '可能符合', tone: 'ok' },
  not_satisfied: { label: '可能不符合', tone: 'bad' },
  unknown: { label: '資料不足', tone: 'neutral' },
  not_applicable: { label: '不適用', tone: 'neutral' },
};

export const CLAIM_TYPE: Record<ClaimType, string> = {
  hospitalization: '疾病住院',
  surgery: '住院手術',
  outpatient: '門診',
  accident: '意外傷害',
};

export const TRI_STATE: Record<TriState, string> = { yes: '是', no: '否', unsure: '不確定' };

export const CLAIM_DOCUMENT_TYPE: Record<ClaimDocumentType, string> = {
  diagnosis_certificate: '診斷證明書',
  receipt: '住院／醫療收據',
  surgery_record: '手術紀錄',
  discharge_summary: '出院病歷摘要',
  other: '其他文件',
};
