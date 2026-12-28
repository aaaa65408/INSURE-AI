import { UNIT_LIST, UNIT_NOT_APPLICABLE, type ComparisonStatus, type DimensionEvidence } from '@features/compare/domain/comparisonModels';
import type { Tone } from '@shared/ui/Tag';

/** The six comparison statuses. Colours describe the state of the evidence, never "better" or "worse". */
export const STATUS: Record<ComparisonStatus, { label: string; tone: Tone }> = {
  same_on_evidence: { label: '依據相同', tone: 'ok' },
  different: { label: '不同', tone: 'brand' },
  partial_match: { label: '部分相符', tone: 'warn' },
  unknown: { label: '未知', tone: 'neutral' },
  not_applicable: { label: '不適用', tone: 'neutral' },
  not_comparable: { label: '無法比較', tone: 'neutral' },
};

export interface CellText {
  /** The compared value itself, so the wording matches the status tag. */
  value: string;
  /** How the clause words it; shown smaller under the value. */
  detail?: string;
  known: boolean;
}

export function cellText(row: DimensionEvidence | undefined): CellText {
  if (!row) return { value: '未知（缺少已核實的比較資料）', known: false };
  if (!row.reviewed) return { value: '未知（尚未核實）', known: false };
  if (row.unit === UNIT_NOT_APPLICABLE) return { value: '不適用', detail: row.description, known: true };
  if (row.normalizedValue === undefined) return { value: '未知', known: false };
  const raw = typeof row.normalizedValue === 'number' ? row.normalizedValue.toLocaleString('zh-TW') : String(row.normalizedValue);
  const value = row.unit && row.unit !== UNIT_LIST ? `${raw} ${row.unit}` : raw;
  return { value, detail: row.description, known: true };
}
