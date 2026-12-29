export const CLAIMS_ROUTE_CONTRACT = {
  method: 'POST',
  path: '/v1/claims/analyze',
  authentication: 'required',
  request: 'ClaimRequestSchema',
  response: 'ClaimAnalysisResult with condition-level source citations',
  notes: [
    'Never return a guaranteed claim approval',
    'Return requires_human_review when policy version is unresolved',
    'Do not expose other users claim records',
  ],
} as const;
