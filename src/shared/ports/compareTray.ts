import { createContext, useContext } from 'react';

export interface CompareCandidate {
  readonly productId: string;
  readonly productName: string;
  readonly companyName: string;
  readonly versionId?: string | null;
  readonly versionLabel?: string | null;
}

export type CompareAddResult = 'added' | 'exists' | 'full';

export interface CompareTrayPort {
  readonly count: number;
  has(productId: string): boolean;
  add(candidate: CompareCandidate): CompareAddResult;
  remove(productId: string): void;
}

export const CompareTrayContext = createContext<CompareTrayPort>({
  count: 0,
  has: () => false,
  add: () => 'full',
  remove: () => undefined,
});

export const useCompareTray = (): CompareTrayPort => useContext(CompareTrayContext);
