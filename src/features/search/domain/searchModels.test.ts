import { describe, expect, it } from 'vitest';
import { matchesQuery, totalHits } from './searchModels';
import { MockSearchRepository } from '../data/MockSearchRepository';

describe('matchesQuery', () => {
  it('matches an exact phrase and a close question', () => {
    expect(matchesQuery('等待期間 契約生效日起三十日', '等待期間')).toBe(true);
    expect(matchesQuery('晴好癌症終身險 等待期間 九十日', '癌症險等待期多久？')).toBe(true);
  });

  it('does not match unrelated text or an empty query', () => {
    expect(matchesQuery('除外責任 既往症', '實支實付')).toBe(false);
    expect(matchesQuery('除外責任', '   ')).toBe(false);
  });
});

describe('global search over the sample index', () => {
  const repository = new MockSearchRepository();

  it('groups hits into products, clauses and diseases', async () => {
    const result = await repository.search('住院');
    expect(result.products.length).toBeGreaterThan(0);
    expect(result.clauses.length).toBeGreaterThan(0);
  });

  it('gives every clause hit a page number and a verified flag', async () => {
    const result = await repository.search('等待期間');
    expect(result.clauses.length).toBeGreaterThan(0);
    expect(result.clauses.every((hit) => hit.pageNumber > 0 && typeof hit.verified === 'boolean')).toBe(true);
  });

  it('finds a disease by its everyday name', async () => {
    const result = await repository.search('盲腸炎');
    expect(result.concepts.map((hit) => hit.name)).toContain('急性闌尾炎');
  });

  it('returns nothing rather than a guess when there is no hit', async () => {
    expect(totalHits(await repository.search('qwerty'))).toBe(0);
  });
});
