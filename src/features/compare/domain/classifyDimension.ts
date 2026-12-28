import {
  LIST_SEPARATOR,
  UNIT_LIST,
  UNIT_NOT_APPLICABLE,
  type ComparisonStatus,
  type DimensionEvidence,
} from '@features/compare/domain/comparisonModels';

/**
 * Same rule as packages/product-comparison, extended with the two statuses the
 * package leaves open: not_applicable (unit n/a) and partial_match (overlapping lists).
 * Missing or unreviewed evidence is always 未知; nothing is inferred.
 */
export function classifyDimension(items: DimensionEvidence[], expectedCount: number = items.length): ComparisonStatus {
  if (items.length === 0 || items.length < expectedCount) return 'unknown';
  if (items.some((item) => !item.reviewed || item.evidence.some((source) => !source.reviewed))) return 'unknown';

  const notApplicable = items.filter((item) => item.unit === UNIT_NOT_APPLICABLE);
  if (notApplicable.length === items.length) return 'not_applicable';
  if (notApplicable.length > 0) return 'not_comparable';

  if (items.some((item) => item.normalizedValue === undefined)) return 'unknown';
  if (items.length < 2) return 'not_comparable';

  const units = new Set(items.map((item) => item.unit ?? ''));
  if (units.size > 1) return 'not_comparable';

  if (units.has(UNIT_LIST)) return classifyLists(items.map((item) => String(item.normalizedValue)));

  const values = new Set(items.map((item) => JSON.stringify(item.normalizedValue)));
  return values.size === 1 ? 'same_on_evidence' : 'different';
}

function classifyLists(lists: string[]): ComparisonStatus {
  const sets = lists.map((list) => new Set(list.split(LIST_SEPARATOR).map((entry) => entry.trim()).filter(Boolean)));
  const [first, ...rest] = sets;
  const shared = [...first].filter((entry) => rest.every((set) => set.has(entry)));
  const allEqual = rest.every((set) => set.size === first.size) && shared.length === first.size;
  if (allEqual) return 'same_on_evidence';
  return shared.length > 0 ? 'partial_match' : 'different';
}
