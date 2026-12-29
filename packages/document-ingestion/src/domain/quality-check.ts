import type { IngestionPage } from './ingestion-page';

const CRITICAL_PATTERNS = [
  /不包括|不保|不得|除外|除非|但書|等待期間|等待期/,
  /[0-9０-９]+\s*(日|天|年|個月|％|%|元)/,
  /第[一二三四五六七八九十百0-9０-９]+條/,
];

export function assessPageQuality(page: IngestionPage): string[] {
  const flags = [...page.criticalWordingFlags];
  if (!page.extractedText.trim()) flags.push('empty_page');
  if (page.ocrConfidence !== undefined && page.ocrConfidence < 0.7) flags.push('low_ocr_confidence');
  if (CRITICAL_PATTERNS.some((pattern) => pattern.test(page.extractedText))) {
    flags.push('critical_wording_requires_review');
  }
  return [...new Set(flags)];
}
