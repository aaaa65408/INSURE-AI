import { MAX_UPLOAD_BYTES, type DocumentItem, type DocumentStatus, type ReviewState } from '@features/documents/domain/documentModels';
import type { Tone } from '@shared/ui/Tag';

export const OCR_STATUS: Record<DocumentStatus, { label: string; tone: Tone }> = {
  pending: { label: '等待 OCR', tone: 'neutral' },
  processing: { label: 'OCR 處理中', tone: 'brand' },
  ready: { label: 'OCR 完成', tone: 'ok' },
  failed: { label: 'OCR 失敗', tone: 'bad' },
  restricted: { label: '限制存取', tone: 'warn' },
};

export const REVIEW_STATE: Record<ReviewState, { label: string; tone: Tone }> = {
  reviewed: { label: '已核實', tone: 'ok' },
  pending_review: { label: '待審核', tone: 'warn' },
  rejected: { label: '審核退回', tone: 'bad' },
  unknown: { label: '審核狀態未知', tone: 'neutral' },
};

export const DOCUMENT_TYPE_LABEL: Record<string, string> = {
  policy_wording: '保單條款',
  application_form: '要保書',
  benefit_schedule: '給付項目表',
  other: '其他文件',
};

/** Why a file cannot be uploaded; null when it is acceptable. */
export function fileProblem(file: File | null): string | null {
  if (!file) return '請選擇要上傳的 PDF 檔案。';
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return '只接受 PDF 檔案。';
  if (file.size === 0) return '這個檔案是空的。';
  if (file.size > MAX_UPLOAD_BYTES) return '檔案超過 30 MB 上限。';
  return null;
}

const normalize = (text: string) => text.trim().toLowerCase().replace(/\.pdf$/, '').replace(/\s+/g, '');

/** A document with the same title, or the same size for the same product version, may be a duplicate. */
export function findPossibleDuplicate(
  documents: readonly DocumentItem[],
  candidate: { title: string; sizeBytes: number; productVersionId: string },
): DocumentItem | null {
  const title = normalize(candidate.title);
  return (
    documents.find(
      (document) =>
        (title !== '' && normalize(document.documentTitle) === title) ||
        (document.productVersionId === candidate.productVersionId && document.fileSizeBytes === candidate.sizeBytes),
    ) ?? null
  );
}

/** OCR confidence is a reference value only; it never means the text is correct. */
export function confidenceLabel(confidence: number | null): string {
  if (confidence === null) return '信心度未知';
  return `OCR 信心度 ${Math.round(confidence * 100)}%（僅供參考）`;
}

export const canStartOcr = (status: DocumentStatus): boolean => status === 'pending' || status === 'failed';
