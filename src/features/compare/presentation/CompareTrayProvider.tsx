import { useMemo, type ReactNode } from 'react';
import { basketStore } from '@features/compare/data/compareContainer';
import { addToBasket, removeFromBasket } from '@features/compare/domain/basket';
import { CompareTrayContext, type CompareTrayPort } from '@shared/ports/compareTray';
import { useStore } from '@shared/utils/createStore';

/** Lets "加入比較" work on any screen without features importing this one. */
export function CompareTrayProvider({ children }: { children: ReactNode }) {
  const basket = useStore(basketStore);
  const port = useMemo<CompareTrayPort>(
    () => ({
      count: basket.length,
      has: (productId) => basket.some((item) => item.productId === productId),
      add: (candidate) => {
        const next = addToBasket(basketStore.get(), candidate);
        basketStore.set(next.basket);
        return next.result;
      },
      remove: (productId) => basketStore.set((current) => removeFromBasket(current, productId)),
    }),
    [basket],
  );
  return <CompareTrayContext.Provider value={port}>{children}</CompareTrayContext.Provider>;
}
