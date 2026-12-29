import { describe, expect, it } from 'vitest';
import { AnalyzeClaim } from '../src/application/analyze-claim';
import type { ClaimCase } from '../src/domain/claim-case';
import type { PolicyCondition } from '../src/domain/condition';

const claim: ClaimCase = {
  id: 'case-1', ownerUserId: 'user-1', contractStartDate: '2020-01-01',
  eventDate: '2025-01-01', facts: { inpatient: true },
};

const condition: PolicyCondition = {
  key: 'hospitalization', type: 'hospitalization',
  description: '符合住院條件', factKey: 'inpatient', expectedValue: true,
  source: [{ productVersionId: 'v1', documentId: 'd1', documentTitle: '條款', pageNumber: 2, clauseId: 'c1', clauseCode: '第十條' }],
  requiredDocuments: ['診斷證明書'], reviewed: true,
};

describe('AnalyzeClaim', () => {
  it('requires human review when the applicable policy version is unresolved', () => {
    const result = new AnalyzeClaim().execute({ claim, conditions: [condition], requiredDocuments: [], versionResolved: false });
    expect(result.status).toBe('requires_human_review');
  });

  it('does not treat missing facts as satisfied', () => {
    const result = new AnalyzeClaim().execute({
      claim: { ...claim, facts: {} }, conditions: [condition],
      requiredDocuments: [{ documentType: '診斷證明書', reason: '確認診斷及住院事實' }],
      versionResolved: true,
    });
    expect(result.status).toBe('insufficient_information');
    expect(result.conditions[0].outcome).toBe('unknown');
  });

  it('returns only potentially eligible, never guaranteed approval, when configured conditions match', () => {
    const result = new AnalyzeClaim().execute({ claim, conditions: [condition], requiredDocuments: [], versionResolved: true });
    expect(result.status).toBe('potentially_eligible');
    expect(result.summary).toContain('不代表保險公司必然給付');
  });
});
