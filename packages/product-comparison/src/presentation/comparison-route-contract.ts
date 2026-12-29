export const COMPARISON_ROUTE_CONTRACT = {
  method: 'POST',
  path: '/v1/products/compare',
  authentication: 'required',
  request: 'ComparisonRequestSchema',
  response: 'ProductComparisonResult',
  maxProducts: 5,
  requirements: [
    'exact product version identifiers',
    'dimension-level statuses',
    'clause citations with page numbers',
    'unknown and not-comparable states',
    'historical version labels',
  ],
} as const;
