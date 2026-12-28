export interface Clause {
  readonly id: string;
  /** For example 第 4 條 */
  readonly code: string;
  readonly title: string;
  readonly text: string;
  readonly pageNumber: number;
}

export interface ClauseDocument {
  readonly documentId: string;
  readonly title: string;
  readonly productId: string;
  readonly productName: string;
  readonly companyName: string;
  readonly versionLabel: string;
  readonly verified: boolean;
  /** Licence-restricted documents show a summary and the source only. */
  readonly licenseRestricted: boolean;
  readonly sourceLabel: string;
  readonly sourceUrl: string | null;
  readonly pageCount: number;
  readonly clauses: readonly Clause[];
}

export interface ClauseRepository {
  getDocument(documentId: string, signal?: AbortSignal): Promise<ClauseDocument | null>;
}

export interface ClauseMatches {
  readonly clauses: readonly Clause[];
  readonly matchCount: number;
}

/** Keyword search inside one document: clauses containing the keyword and the number of hits. */
export function searchClauses(clauses: readonly Clause[], keyword: string): ClauseMatches {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return { clauses, matchCount: 0 };
  let matchCount = 0;
  const matched = clauses.filter((clause) => {
    const hits = `${clause.code} ${clause.title} ${clause.text}`.toLowerCase().split(needle).length - 1;
    matchCount += hits;
    return hits > 0;
  });
  return { clauses: matched, matchCount };
}
