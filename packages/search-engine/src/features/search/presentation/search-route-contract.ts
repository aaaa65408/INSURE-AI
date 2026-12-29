export const SEARCH_ROUTE = {
  method: 'POST',
  path: '/v1/search/policies',
  authentication: 'required',
  response: {
    results: 'RankedEvidence[] with document/version/page/clause provenance',
    retrieval: 'exactCount/fullTextCount/semanticCount',
    warnings: 'string[]',
  },
} as const;
