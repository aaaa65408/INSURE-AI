import type { CompareAddResult, CompareCandidate } from '@shared/ports/compareTray';

export const BASKET_MIN = 2;
export const BASKET_MAX = 4;

export type Basket = readonly CompareCandidate[];

export function addToBasket(basket: Basket, candidate: CompareCandidate): { basket: Basket; result: CompareAddResult } {
  if (basket.some((item) => item.productId === candidate.productId)) return { basket, result: 'exists' };
  if (basket.length >= BASKET_MAX) return { basket, result: 'full' };
  return { basket: [...basket, candidate], result: 'added' };
}

export const removeFromBasket = (basket: Basket, productId: string): Basket =>
  basket.filter((item) => item.productId !== productId);

export const setBasketVersion = (basket: Basket, productId: string, versionId: string, versionLabel: string): Basket =>
  basket.map((item) => (item.productId === productId ? { ...item, versionId, versionLabel } : item));

/** Comparing needs at least two products, each with a chosen version. */
export function basketBlocker(basket: Basket): string | null {
  if (basket.length < BASKET_MIN) return `至少加入 ${BASKET_MIN} 項商品才能開始比較。`;
  if (basket.some((item) => !item.versionId)) return '請為每項商品選擇版本。';
  return null;
}
