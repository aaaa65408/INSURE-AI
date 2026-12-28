/** Citation and answer shapes aligned with backend/api ai-policy-qa (PolicyCitation, PolicyQaResponse). */
export interface PolicyCitation {
  readonly clauseId: string;
  readonly documentTitle: string;
  readonly versionLabel: string;
  readonly pageNumber: number | null;
  readonly clauseCode: string | null;
}

/** Official clause text quoted next to the AI explanation. */
export interface QuotedClause {
  readonly citation: PolicyCitation;
  readonly productName: string;
  readonly documentId: string;
  readonly clauseText: string;
}

export interface AssistantAnswer {
  readonly status: 'answered' | 'insufficient_evidence';
  readonly summary: string;
  readonly explanation: string;
  readonly supportedFacts: readonly string[];
  readonly missingFacts: readonly string[];
  readonly caveats: readonly string[];
  readonly citations: readonly PolicyCitation[];
  readonly requiresHumanReview: boolean;
  readonly confidence: 'low' | 'medium' | 'high';
  readonly quotedClauses: readonly QuotedClause[];
}

export interface ChatMessage {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly text: string;
  readonly answer?: AssistantAnswer;
  /** Set when the request failed; the user can retry. */
  readonly failed?: boolean;
  readonly createdAt: string;
}

export interface Conversation {
  readonly id: string;
  readonly title: string;
  readonly messages: readonly ChatMessage[];
  readonly updatedAt: string;
}

export interface AssistantRepository {
  ask(question: string, signal?: AbortSignal): Promise<AssistantAnswer>;
}

export interface ConversationRepository {
  load(): Conversation[];
  save(conversations: readonly Conversation[]): void;
}

export const MAX_QUESTION_LENGTH = 2000;
export const QUICK_PROMPTS = ['癌症險等待期多久？', '實支實付怎麼算？', '這個手術有理賠嗎？', '住院醫療險可以理賠哪些？'];
