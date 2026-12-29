import type { DimensionEvidence, ComparisonStatus } from './comparison-dimension';

export function classifyDimension(items: DimensionEvidence[]): ComparisonStatus {
  if (items.length === 0) return 'unknown';
  if (items.some((item) => !item.reviewed || item.evidence.some((e) => !e.reviewed))) return 'unknown';

  const applicable = items.filter((item) => item.normalizedValue !== undefined);
  if (applicable.length !== items.length) return 'unknown';
  if (applicable.length < 2) return 'not_comparable';

  const units = new Set(applicable.map((item) => item.unit ?? ''));
  if (units.size > 1) return 'not_comparable';

  const values = new Set(applicable.map((item) => JSON.stringify(item.normalizedValue)));
  if (values.size === 1) return 'same_on_evidence';
  return 'different';
}
