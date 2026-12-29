import { qaResponseSchema } from "./qa-response-schema.js";
import type { PolicyEvidence, PolicyQaResponse, PolicyVersionContext } from "../domain/qa-contract.js";
import { PolicyQaError } from "../domain/qa-errors.js";

export function validateQaResponse(
  raw: unknown,
  evidence: readonly PolicyEvidence[],
  version: PolicyVersionContext
): PolicyQaResponse {
  const parsed = qaResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PolicyQaError("INVALID_MODEL_OUTPUT", "模型回傳格式不符合規範。");
  }
  const evidenceById = new Map(evidence.map((item) => [item.clauseId, item]));
  const citations = parsed.data.citations.map((citation) => {
    const source = evidenceById.get(citation.clauseId);
    if (!source) {
      throw new PolicyQaError("INVALID_MODEL_OUTPUT", "模型引用了未檢索到的條款。");
    }
    return {
      clauseId: source.clauseId,
      documentTitle: source.documentTitle,
      versionLabel: version.versionLabel,
      pageNumber: source.pageNumber,
      clauseCode: source.clauseCode
    };
  });

  if (parsed.data.status === "answered" && citations.length === 0) {
    throw new PolicyQaError("INVALID_MODEL_OUTPUT", "有實質回答但沒有可核對的條款引用。");
  }
  if (evidence.length === 0 && parsed.data.status !== "insufficient_evidence") {
    throw new PolicyQaError("INVALID_MODEL_OUTPUT", "沒有證據時不得產生實質結論。");
  }
  return { ...parsed.data, citations };
}
