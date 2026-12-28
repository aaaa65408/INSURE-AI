/** Clause hit, aligned with packages/search-engine SearchEvidence. */
export interface SearchEvidence {
  clauseId: string;
  clauseCode?: string;
  clauseTitle?: string;
  excerpt: string;
  documentId: string;
  documentTitle: string;
  productId: string;
  productName: string;
  companyName: string;
  versionId: string;
  versionLabel: string;
  pageNumber: number;
  verified: boolean;
  effectiveFrom?: string;
  effectiveTo?: string;
  sourceUrl?: string;
}

export interface ProductHit {
  productId: string;
  productName: string;
  companyName: string;
  versionLabel: string | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  discontinued: boolean;
  verified: boolean;
  sourceLabel: string;
}

export interface ConceptHit {
  conceptId: string;
  name: string;
  type: 'disease' | 'procedure';
  matchedName: string;
  codes: string[];
  verified: boolean;
  sourceLabel: string;
}

export interface GlobalSearchResult {
  products: ProductHit[];
  clauses: SearchEvidence[];
  concepts: ConceptHit[];
}

export interface GlobalSearchRepository {
  search(query: string, signal?: AbortSignal): Promise<GlobalSearchResult>;
}

export type SearchTab = 'all' | 'products' | 'clauses' | 'concepts';

export const totalHits = (result: GlobalSearchResult): number =>
  result.products.length + result.clauses.length + result.concepts.length;

/** Words that make a question but carry no search meaning. */
const QUESTION_WORDS = /多久|怎麼算|怎麼|什麼|哪些|可以|這個|是否|有沒有|嗎|呢|的/g;

/**
 * Chinese text has no word breaks, so a hit is either the whole query or
 * at least half of the query's two-character pairs appearing in the text.
 */
export function matchesQuery(text: string, query: string): boolean {
  const haystack = text.toLowerCase();
  const typed = query.trim().toLowerCase().replace(/[\s？?。，、！!]+/g, '');
  if (!typed) return false;
  if (haystack.includes(typed)) return true;
  const needle = typed.replace(QUESTION_WORDS, '');
  if (needle.length < 3) return false;
  const pairs = Array.from({ length: needle.length - 1 }, (_, index) => needle.slice(index, index + 2));
  const found = pairs.filter((pair) => haystack.includes(pair)).length;
  return found >= Math.ceil(pairs.length / 2);
}
