export { registerOcrJobRoutes } from "./presentation/ocr-job-route.js";
export { ProcessOcrJob } from "./application/process-ocr-job.js";
export { parseClauseCandidates, CLAUSE_PARSER_VERSION } from "./application/parse-clause-candidates.js";
export type { NormalizedOcrPage, ClauseCandidate } from "./domain/ocr-result.js";
