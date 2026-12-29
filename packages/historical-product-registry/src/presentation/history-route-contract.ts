export const HISTORY_ROUTE_CONTRACT = {
  timeline: { method: 'GET', path: '/v1/products/:productId/history' },
  resolveVersion: { method: 'POST', path: '/v1/products/:productId/resolve-version' },
  gaps: { method: 'GET', path: '/v1/products/:productId/history-gaps' },
  authentication: 'required',
  resolutionStatuses: ['resolved','ambiguous','unresolved','conflict'],
} as const;
