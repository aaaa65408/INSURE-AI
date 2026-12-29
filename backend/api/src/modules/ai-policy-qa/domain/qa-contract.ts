export interface PolicyQaRequest {
  readonly productId: string;
  readonly contractStartDate: string;
  readonly question: string;
  readonly policyVersionId?: string;
}

export interface PolicyVersionContext {
  readonly productId: string;
  readonly productName: string;
  readonly companyName: string;
  readonly versionId: string;
  readonly versionLabel: string;
  readonly approvalOrFilingNumber: string | null;
  readonly contractEffectiveFrom: string | null;
  readonly contractEffectiveTo: string | null;
}

export interface PolicyEvidence {
  readonly clauseId: string;
  readonly clauseCode: string | null;
  readonly clauseTitle: string | null;
  readonly clauseText: string;
  readonly documentId: string;
  readonly documentTitle: string;
  readonly pageNumber: number | null;
  readonly versionId: string;
}

export interface PolicyCitation {
  readonly clauseId: string;
  readonly documentTitle: string;
  readonly versionLabel: string;
  readonly pageNumber: number | null;
  readonly clauseCode: string | null;
}

export interface PolicyQaResponse {
  readonly status: "answered" | "insufficient_evidence";
  readonly summary: string;
  readonly explanation: string;
  readonly supportedFacts: readonly string[];
  readonly missingFacts: readonly string[];
  readonly caveats: readonly string[];
  readonly citations: readonly PolicyCitation[];
  readonly requiresHumanReview: boolean;
  readonly confidence: "low" | "medium" | "high";
}

export const MAX_QUESTION_LENGTH = 2000;
export const MAX_EVIDENCE_ITEMS = 8;
export const MAX_EVIDENCE_CHARS = 18000;
