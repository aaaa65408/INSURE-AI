import { describe, expect, it } from 'vitest';
import { canStartOcr, confidenceLabel, fileProblem, findPossibleDuplicate } from './uploadRules';
import type { DocumentItem } from '../domain/documentModels';

const file = (name: string, size: number, type = 'application/pdf') => {
  const blob = new File(['x'], name, { type });
  Object.defineProperty(blob, 'size', { value: size });
  return blob;
};

const existing: DocumentItem = {
  id: 'd1',
  productVersionId: 'v1',
  documentTitle: '安心久久住院醫療 保單條款',
  documentType: 'policy_wording',
  mimeType: 'application/pdf',
  fileSizeBytes: 1200,
  status: 'ready',
  pageCount: 24,
  createdAt: '2026-03-01T00:00:00Z',
  reviewState: 'reviewed',
  productLabel: null,
};

describe('upload rules', () => {
  it('accepts only non-empty PDFs up to 30 MB', () => {
    expect(fileProblem(null)).toContain('請選擇');
    expect(fileProblem(file('a.png', 10, 'image/png'))).toBe('只接受 PDF 檔案。');
    expect(fileProblem(file('a.pdf', 31 * 1024 * 1024))).toContain('30 MB');
    expect(fileProblem(file('a.pdf', 1024))).toBeNull();
  });

  it('warns about a possible duplicate by title or by size within the same version', () => {
    expect(findPossibleDuplicate([existing], { title: '安心久久住院醫療 保單條款.pdf', sizeBytes: 5, productVersionId: 'v9' })?.id).toBe('d1');
    expect(findPossibleDuplicate([existing], { title: '另一份', sizeBytes: 1200, productVersionId: 'v1' })?.id).toBe('d1');
    expect(findPossibleDuplicate([existing], { title: '另一份', sizeBytes: 1200, productVersionId: 'v2' })).toBeNull();
  });

  it('labels OCR confidence as reference only', () => {
    expect(confidenceLabel(0.934)).toBe('OCR 信心度 93%（僅供參考）');
    expect(confidenceLabel(null)).toBe('信心度未知');
  });

  it('allows OCR to start only for pending or failed documents', () => {
    expect(canStartOcr('pending')).toBe(true);
    expect(canStartOcr('failed')).toBe(true);
    expect(canStartOcr('processing')).toBe(false);
    expect(canStartOcr('ready')).toBe(false);
  });
});
