import { describe, expect, it } from 'vitest';
import { parseArticleNo, searchRegulations } from './regulationModels';
import { REGULATIONS } from '../data/regulationFixtures';

describe('regulation search', () => {
  it('reads article numbers in the forms people type', () => {
    expect(parseArticleNo('第 64 條')).toBe('64');
    expect(parseArticleNo('64')).toBe('64');
    expect(parseArticleNo('據實說明')).toBeNull();
  });

  it('finds an article by number', () => {
    const hits = searchRegulations(REGULATIONS, '第64條');
    expect(hits).toHaveLength(1);
    expect(hits[0].regulation.name).toBe('保險法');
    expect(hits[0].articles.map((article) => article.no)).toEqual(['64']);
  });

  it('finds articles by keyword and regulations by name', () => {
    expect(searchRegulations(REGULATIONS, '據實說明')[0].articles[0].no).toBe('64');
    expect(searchRegulations(REGULATIONS, '金融消費者').map((hit) => hit.regulation.id)).toEqual(['financial-consumer-protection-act']);
  });

  it('lists every regulation for an empty query and nothing for no match', () => {
    expect(searchRegulations(REGULATIONS, '')).toHaveLength(REGULATIONS.length);
    expect(searchRegulations(REGULATIONS, '不存在的字詞')).toEqual([]);
  });
});
