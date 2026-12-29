export interface NormalizedOcrPage {
  readonly pageNumber: number;
  readonly text: string;
  /** Normalized confidence in [0, 1], or null if provider gives no score. */
  readonly confidence: number | null;
  readonly rawConfidence: number | null;
  readonly languageCode: string | null;
  readonly providerName: string;
  readonly extractionMethod: "embedded_text" | "ocr";
}

export interface ClauseCandidate {
  readonly clauseCode: string | null;
  readonly clauseTitle: string | null;
  readonly clauseText: string;
  readonly clauseType: "article" | "chapter" | "section" | "general";
  readonly sourcePageNumber: number;
  readonly sequenceNumber: number;
  readonly confidence: number | null;
  readonly reviewStatus: "unreviewed" | "needs_review";
}
