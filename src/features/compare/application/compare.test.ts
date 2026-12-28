import { describe, expect, it } from 'vitest';
import { CompareProducts } from './CompareProducts';
import { MockComparisonRepository } from '../data/MockComparisonRepository';
import { addToBasket, BASKET_MAX, basketBlocker } from '../domain/basket';
import { classifyDimension } from '../domain/classifyDimension';
import type { DimensionEvidence } from '../domain/comparisonModels';

const row = (value: DimensionEvidence['normalizedValue'], unit?: string, reviewed = true): DimensionEvidence => ({
  dimension: 'waiting_period',
  normalizedValue: value,
  unit,
  reviewed,
  evidence: [],
});

describe('classifyDimension: the six statuses', () => {
  it('依據相同 when verified values match', () => expect(classifyDimension([row(30, '日'), row(30, '日')])).toBe('same_on_evidence'));
  it('不同 when verified values differ', () => expect(classifyDimension([row(30, '日'), row(90, '日')])).toBe('different'));
  it('部分相符 when lists overlap', () =>
    expect(classifyDimension([row('既往症、美容手術', 'list'), row('既往症、牙科治療', 'list')])).toBe('partial_match'));
  it('未知 when anything is unreviewed or missing', () => {
    expect(classifyDimension([row(30, '日'), row(30, '日', false)])).toBe('unknown');
    expect(classifyDimension([row(30, '日')], 2)).toBe('unknown');
    expect(classifyDimension([])).toBe('unknown');
  });
  it('不適用 when the item applies to none of the products', () =>
    expect(classifyDimension([row(undefined, 'n/a'), row(undefined, 'n/a')])).toBe('not_applicable'));
  it('無法比較 when units differ or it applies to only some products', () => {
    expect(classifyDimension([row(75, '歲'), row('終身', '')])).toBe('not_comparable');
    expect(classifyDimension([row(30, '日'), row(undefined, 'n/a')])).toBe('not_comparable');
  });
});

describe('compare basket', () => {
  const item = (id: string) => ({ productId: id, productName: id, companyName: 'c', versionId: `${id}-v`, versionLabel: 'v' });

  it('needs at least two products with a version each', () => {
    expect(basketBlocker([item('a')])).toContain('至少加入 2 項');
    expect(basketBlocker([item('a'), { ...item('b'), versionId: null }])).toBe('請為每項商品選擇版本。');
    expect(basketBlocker([item('a'), item('b')])).toBeNull();
  });

  it('does not add duplicates or exceed the limit', () => {
    let basket = addToBasket([], item('a')).basket;
    expect(addToBasket(basket, item('a')).result).toBe('exists');
    for (const id of ['b', 'c', 'd']) basket = addToBasket(basket, item(id)).basket;
    expect(basket).toHaveLength(BASKET_MAX);
    expect(addToBasket(basket, item('e')).result).toBe('full');
  });
});

describe('CompareProducts with sample evidence', () => {
  const compare = new CompareProducts(new MockComparisonRepository());
  const anxin = { productId: 'prd-anxin-med', productName: '安心久久住院醫療', companyName: '國泰和人壽', versionId: 'prd-anxin-med-v3.2', versionLabel: 'v3.2' };
  const kangjian = { productId: 'prd-kangjian-med', productName: '康健終身醫療險', companyName: '遠和人壽', versionId: 'prd-kangjian-med-v2.1', versionLabel: 'v2.1' };

  it('never shows a premium amount, with or without conditions', async () => {
    for (const conditions of [null, { age: 35, gender: 'female', occupationClass: 1, paymentMode: 'annual' } as const]) {
      const result = await compare.execute([anxin, kangjian], conditions);
      const premium = result.dimensions.find((dimension) => dimension.dimension === 'premium');
      expect(premium?.overallStatus).toBe('unknown');
      expect(premium?.products.every((product) => product.evidence.length === 0)).toBe(true);
    }
  });

  it('does not rank products', async () => {
    const result = await compare.execute([anxin, kangjian], null);
    expect(JSON.stringify(result)).not.toMatch(/最好|最佳|推薦|勝出/);
    expect(result.limitations.join('')).toContain('不對商品排名');
  });

  it('marks a version without verified evidence as 未知', async () => {
    const old = { ...anxin, versionId: 'prd-anxin-med-v2.0', versionLabel: 'v2.0' };
    const result = await compare.execute([old, kangjian], null);
    expect(result.dimensions.every((dimension) => dimension.overallStatus === 'unknown')).toBe(true);
  });

  it('refuses fewer than two products', async () => {
    await expect(compare.execute([anxin], null)).rejects.toThrow('COMPARE_SELECTION_COUNT');
  });
});
