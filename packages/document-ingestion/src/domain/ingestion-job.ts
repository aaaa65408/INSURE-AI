export type IngestionStatus =
  | 'queued' | 'validating' | 'scanning' | 'extracting' | 'ocr'
  | 'review_required' | 'approved' | 'rejected' | 'failed';

export type IngestionJob = {
  id: string;
  requestedBy: string;
  idempotencyKey: string;
  sourceFilename: string;
  declaredMimeType?: string;
  fileSizeBytes?: number;
  sha256?: string;
  status: IngestionStatus;
  errorCode?: string;
};
