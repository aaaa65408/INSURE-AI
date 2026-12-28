import { describe, expect, it } from 'vitest';
import { searchClauses } from './clauseModels';
import { MockClauseRepository } from '../data/MockClauseRepository';

const clauses = [
  { id: 'c4', code: '第 4 條', title: '等待期間', text: '本契約生效日起三十日為等待期間。等待期間內發生的疾病不在保障範圍。', pageNumber: 5 },
  { id: 'c12', code: '第 12 條', title: '除外責任', text: '投保前已存在的疾病。', pageNumber: 12 },
];

describe('searchClauses', () => {
  it('returns matching clauses and counts every hit, including the title', () => {
    const result = searchClauses(clauses, '等待期間');
    expect(result.clauses.map((clause) => clause.id)).toEqual(['c4']);
    expect(result.matchCount).toBe(3);
  });

  it('returns everything for an empty keyword', () => {
    expect(searchClauses(clauses, '  ').clauses).toHaveLength(2);
  });
});

describe('sample clause documents', () => {
  const repository = new MockClauseRepository();

  it('never returns the full text of a licence-restricted document', async () => {
    const restricted = await repository.getDocument('doc-prd-changle-ltc-v1.0');
    expect(restricted?.licenseRestricted).toBe(true);
    expect(restricted?.clauses.every((clause) => clause.text === '')).toBe(true);
  });

  it('gives every clause a page number so citations can show their source', async () => {
    const document = await repository.getDocument('doc-prd-anxin-med-v3.2');
    expect(document?.clauses.length).toBeGreaterThan(5);
    expect(document?.clauses.every((clause) => clause.pageNumber > 0)).toBe(true);
  });

  it('returns null for an unknown document', async () => {
    expect(await repository.getDocument('nope')).toBeNull();
  });
});
