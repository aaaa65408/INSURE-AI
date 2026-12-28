export interface RegulationArticle {
  /** Article number as text, for example "64" or "127-1". */
  readonly no: string;
  readonly heading: string;
  readonly text: string;
}

export interface Regulation {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  /** Null is shown as 未知; dates are never guessed. */
  readonly effectiveDate: string | null;
  readonly sourceName: string;
  readonly sourceUrl: string;
  /** True when the article text is a sample summary and not the official wording. */
  readonly isSummary: boolean;
  readonly articles: readonly RegulationArticle[];
}

export interface RegulationHit {
  readonly regulation: Regulation;
  /** Articles that matched; empty when only the regulation name matched. */
  readonly articles: readonly RegulationArticle[];
}

export interface RegulationRepository {
  search(query: string, signal?: AbortSignal): Promise<RegulationHit[]>;
  get(regulationId: string, signal?: AbortSignal): Promise<Regulation | null>;
}

/** "第64條", "64", "第 64 條" -> "64"; null when the query is not an article number. */
export function parseArticleNo(query: string): string | null {
  const match = query.replace(/\s+/g, '').match(/^第?(\d+(?:-\d+)?)條?$/);
  return match ? match[1] : null;
}

/** Search by regulation name, article number or keyword. An empty query lists every regulation. */
export function searchRegulations(regulations: readonly Regulation[], query: string): RegulationHit[] {
  const text = query.trim();
  if (!text) return regulations.map((regulation) => ({ regulation, articles: [] }));
  const articleNo = parseArticleNo(text);
  const hits: RegulationHit[] = [];
  for (const regulation of regulations) {
    const articles = regulation.articles.filter((article) =>
      articleNo ? article.no === articleNo : `${article.heading}${article.text}`.includes(text),
    );
    if (articles.length > 0 || (!articleNo && regulation.name.includes(text))) hits.push({ regulation, articles });
  }
  return hits;
}
