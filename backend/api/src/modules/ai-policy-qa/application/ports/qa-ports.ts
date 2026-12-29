import type { PolicyEvidence, PolicyVersionContext, PolicyQaResponse } from "../../domain/qa-contract.js";

export interface PolicyVersionResolver {
  resolveVerifiedVersion(input: {
    productId: string;
    contractStartDate: string;
    requestedVersionId?: string;
  }): Promise<PolicyVersionContext>;
}

export interface PolicyEvidenceRepository {
  searchVerifiedClauses(input: {
    productId: string;
    versionId: string;
    question: string;
    limit: number;
  }): Promise<PolicyEvidence[]>;
}

export interface LlmProvider {
  readonly providerId: string;
  readonly modelId: string;
  generateStructured(input: {
    systemPrompt: string;
    userPrompt: string;
    timeoutMs: number;
    maxOutputTokens: number;
  }): Promise<unknown>;
}

export interface PolicyQaLogger {
  info(event: string, metadata: Record<string, string | number | boolean | null>): void;
  error(event: string, metadata: Record<string, string | number | boolean | null>): void;
}

export interface PolicyQaDependencies {
  readonly versionResolver: PolicyVersionResolver;
  readonly evidenceRepository: PolicyEvidenceRepository;
  readonly llmProvider: LlmProvider;
  readonly logger: PolicyQaLogger;
}

export type ValidatedQaResponse = PolicyQaResponse;
