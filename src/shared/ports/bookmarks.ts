import { createContext, useContext } from 'react';

export type BookmarkKind = 'clause' | 'ai_answer' | 'product' | 'comparison' | 'regulation';

export const BOOKMARK_KIND_LABEL: Record<BookmarkKind, string> = {
  clause: '條款',
  ai_answer: 'AI 回答',
  product: '商品',
  comparison: '比較結果',
  regulation: '法規條文',
};

export interface BookmarkTarget {
  readonly kind: BookmarkKind;
  readonly refId: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly route: string;
}

export interface BookmarkPort {
  isBookmarked(kind: BookmarkKind, refId: string): boolean;
  /** Returns true when the item is bookmarked after the call. */
  toggle(target: BookmarkTarget): boolean;
}

export const BookmarkContext = createContext<BookmarkPort>({
  isBookmarked: () => false,
  toggle: () => false,
});

export const useBookmarks = (): BookmarkPort => useContext(BookmarkContext);
