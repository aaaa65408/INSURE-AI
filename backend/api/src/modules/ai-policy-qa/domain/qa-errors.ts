export type QaErrorCode =
  | "VERSION_NOT_FOUND"
  | "VERSION_AMBIGUOUS"
  | "EVIDENCE_UNAVAILABLE"
  | "PROVIDER_TIMEOUT"
  | "PROVIDER_FAILURE"
  | "INVALID_MODEL_OUTPUT";

export class PolicyQaError extends Error {
  constructor(readonly code: QaErrorCode, message: string) {
    super(message);
    this.name = "PolicyQaError";
  }
}
