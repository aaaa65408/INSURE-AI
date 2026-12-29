import { describe, expect, it } from 'vitest';
import { classifyDimension } from '../src/domain/classify-dimension';
import type { DimensionEvidence } from '../src/domain/comparison-dimension';

const row = (version: string, value: string, reviewed = true): DimensionEvidence => ({
  dimension: 'waiting_period', normalizedValue: value, unit: 'days', reviewed,
  evidence: [{
    productId: `p-${version}`, productVersionId: version, productName: `商品${version}`,
    versionLabel: '2024版', documentId: `d-${version}`, documentTitle: '條款',
    clauseId: `c-${version}`, pageNumber: 1, reviewed,
  }],
});

describe('classifyDimension', () => {
  it('classifies matching reviewed values as same on evidence', () => {
    expect(classifyDimension([row('v1', '30'), row('v2', '30')])).toBe('same_on_evidence');
  });
  it('classifies different reviewed values as different', () => {
    expect(classifyDimension([row('v1', '30'), row('v2', '90')])).toBe('different');
  });
  it('returns unknown if any evidence is not reviewed', () => {
    expect(classifyDimension([row('v1', '30'), row('v2', '90', false)])).toBe('unknown');
  });
  it('does not compare inconsistent units', () => {
    expect(classifyDimension([row('v1', '30'), { ...row('v2', '30'), unit: 'months' }])).toBe('not_comparable');
  });
});
