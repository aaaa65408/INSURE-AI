import {
  MAX_EVIDENCE_CHARS,
  MAX_EVIDENCE_ITEMS,
  MAX_QUESTION_LENGTH,
  type PolicyQaRequest,
  type PolicyQaResponse
} from "../domain/qa-contract.js";
import { PolicyQaError } from "../domain/qa-errors.js";
import type { PolicyQaDependencies } from "./ports/qa-ports.js";
import { buildQaUserPrompt } from "./build-qa-prompt.js";
import { validateQaResponse } from "./validate-qa-response.js";
import { POLICY_QA_PROMPT_VERSION, POLICY_QA_SYSTEM_PROMPT } from "../prompts/policy-qa-v1.js";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class AskPolicyQuestion {
  constructor(private readonly dependencies: PolicyQaDependencies) {}

  async execute(request: PolicyQaRequest): Promise<PolicyQaResponse> {
    if (!UUID.test(request.productId) || (request.policyVersionId && !UUID.test(request.policyVersionId))) {
      throw new PolicyQaError("EVIDENCE_UNAVAILABLE", "商品或版本識別碼格式不正確。");
    }
    if (!DATE.test(request.contractStartDate) || Number.isNaN(Date.parse(request.contractStartDate))) {
      throw new PolicyQaError("VERSION_NOT_FOUND", "請提供有效的契約起始日期（YYYY-MM-DD）。");
    }
    const question = request.question.trim();
    if (!question || question.length > MAX_QUESTION_LENGTH) {
      throw new PolicyQaError("EVIDENCE_UNAVAILABLE", `問題長度需介於 1 至 ${MAX_QUESTION_LENGTH} 字元。`);
    }

    const startedAt = Date.now();
    const version = await this.dependencies.versionResolver.resolveVerifiedVersion({
      productId: request.productId,
      contractStartDate: request.contractStartDate,
      ...(request.policyVersionId ? { requestedVersionId: request.policyVersionId } : {})
    });
    const evidence = (await this.dependencies.evidenceRepository.searchVerifiedClauses({
      productId: request.productId,
      versionId: version.versionId,
      question,
      limit: MAX_EVIDENCE_ITEMS
    })).slice(0, MAX_EVIDENCE_ITEMS);

    let remaining = MAX_EVIDENCE_CHARS;
    const boundedEvidence = evidence.map((item) => {
      const clauseText = item.clauseText.slice(0, Math.max(0, remaining));
      remaining -= clauseText.length;
      return { ...item, clauseText };
    }).filter((item) => item.clauseText.length > 0);

    try {
      const raw = await this.dependencies.llmProvider.generateStructured({
        systemPrompt: POLICY_QA_SYSTEM_PROMPT,
        userPrompt: buildQaUserPrompt({ question, contractStartDate: request.contractStartDate, version, evidence: boundedEvidence }),
        timeoutMs: 18000,
        maxOutputTokens: 1800
      });
      const result = validateQaResponse(raw, boundedEvidence, version);
      this.dependencies.logger.info("policy_qa_completed", {
        promptVersion: POLICY_QA_PROMPT_VERSION,
        provider: this.dependencies.llmProvider.providerId,
        model: this.dependencies.llmProvider.modelId,
        evidenceCount: boundedEvidence.length,
        durationMs: Date.now() - startedAt,
        status: result.status
      });
      return result;
    } catch (error) {
      const code = error instanceof PolicyQaError ? error.code : "PROVIDER_FAILURE";
      this.dependencies.logger.error("policy_qa_failed", {
        code,
        provider: this.dependencies.llmProvider.providerId,
        durationMs: Date.now() - startedAt
      });
      if (error instanceof PolicyQaError) throw error;
      throw new PolicyQaError("PROVIDER_FAILURE", "AI 服務暫時無法完成分析，請稍後重試。");
    }
  }
}
