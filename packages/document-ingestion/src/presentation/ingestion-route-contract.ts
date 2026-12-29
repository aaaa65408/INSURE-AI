export const INGESTION_ROUTE_CONTRACT = {
  createJob: { method: 'POST', path: '/v1/documents/ingestion-jobs' },
  getJob: { method: 'GET', path: '/v1/documents/ingestion-jobs/:jobId' },
  getRevision: { method: 'GET', path: '/v1/documents/ingestion-jobs/:jobId/revisions/:revisionId' },
  submitReview: { method: 'POST', path: '/v1/documents/ingestion-revisions/:revisionId/reviews' },
  authentication: 'required',
  processing: 'asynchronous',
} as const;
