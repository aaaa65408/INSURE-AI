import { CompareProducts } from '@features/compare/application/CompareProducts';
import { MockComparisonRepository } from '@features/compare/data/MockComparisonRepository';
import type { Basket } from '@features/compare/domain/basket';
import type { CompareDirectory } from '@features/compare/domain/comparisonModels';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';
import { createStore } from '@shared/utils/createStore';

const KEY = 'compare-basket';
const repository = new MockComparisonRepository();

/** Swap the repository for an API adapter when the comparison endpoint exists. */
export const compareProducts = new CompareProducts(repository);
export const compareDirectory: CompareDirectory = repository;

export const basketStore = createStore<Basket>(readJson<Basket>(KEY, []), (basket) => writeJson(KEY, basket));
