import { describe, expect, it } from 'vitest';
import { assessMapping, normalizeMedicalQuery } from './medicalModels';
import { MockMedicalRepository } from '../data/MockMedicalRepository';

const repository = new MockMedicalRepository();
const find = async (query: string) => repository.search(normalizeMedicalQuery(query), 20);

describe('medical knowledge', () => {
  it('finds a disease by an everyday name and reports how it matched', async () => {
    const [entry] = await find('盲腸炎');
    expect(entry.concept.canonicalName).toBe('急性闌尾炎');
    expect(entry.matchType).toBe('colloquial');
  });

  it('finds a concept by code regardless of letter case', async () => {
    const [entry] = await find('k35.80');
    expect(entry.concept.canonicalName).toBe('急性闌尾炎');
    expect(entry.matchType).toBe('code');
  });

  it('marks several codes as ambiguous and keeps every candidate', async () => {
    const [entry] = await find('急性闌尾炎');
    const assessment = assessMapping(entry);
    expect(assessment.codeAmbiguous).toBe(true);
    expect(assessment.activeCodes.length).toBe(entry.codes.length);
    expect(assessment.activeCodes.length).toBeGreaterThan(1);
  });

  it('marks several clause definitions as ambiguous', async () => {
    const [entry] = await find('急性心肌梗塞');
    expect(assessMapping(entry).clauseAmbiguous).toBe(true);
  });

  it('is not ambiguous with one code and at most one clause definition', async () => {
    const [entry] = await find('白內障');
    expect(assessMapping(entry).ambiguous).toBe(false);
  });

  it('returns nothing for an unknown name', async () => {
    expect(await find('不存在的病名')).toEqual([]);
  });
});
