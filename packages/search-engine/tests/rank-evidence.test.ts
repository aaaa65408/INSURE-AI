import { describe, expect, it } from 'vitest';
import { rankEvidence } from '../src/shared/application/rank-evidence';
import type { SearchEvidence } from '../src/shared/domain/search-evidence';

const evidence: SearchEvidence[] = [
  { clauseId: 'c1', excerpt: '急性心肌梗塞給付條件', documentId: 'd1', documentTitle: '條款A', productId: 'p1', productName: '商品A', companyName: '公司A', versionId: 'v1', versionLabel: '2020版', pageNumber: 3, verified: true },
  { clauseId: 'c2', excerpt: '急性心肌梗塞定義', documentId: 'd2', documentTitle: '條款B', productId: 'p2', productName: '商品B', companyName: '公司B', versionId: 'v2', versionLabel: '2021版', pageNumber: 4, verified: false },
];

describe('rankEvidence', () => {
  it('excludes unverified OCR and preserves source metadata', () => {
    const query = { originalText: '心肌梗塞', normalizedText: '心肌梗塞', terms: ['心肌梗塞'], expandedTerms: ['心肌梗塞'], filters: { verifiedOnly: true as const, limit: 10 } };
    const results = rankEvidence(query, evidence);
    expect(results).toHaveLength(1);
    expect(results[0].documentTitle).toBe('條款A');
    expect(results[0].pageNumber).toBe(3);
  });
});
