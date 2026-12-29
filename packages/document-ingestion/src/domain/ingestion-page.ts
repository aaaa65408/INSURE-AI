export type IngestionPage = {
  pageNumber: number;
  extractedText: string;
  correctedText?: string;
  ocrConfidence?: number;
  language?: string;
  criticalWordingFlags: string[];
  reviewed: boolean;
};
