import type { DocumentItem, DocumentPage, DocumentRepository, UploadInput, UploadTarget } from '@features/documents/domain/documentModels';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';
import { mockDelay } from '@shared/utils/mockDelay';
import { newId } from '@shared/utils/format';

const KEY = 'documents';
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

const TARGETS: UploadTarget[] = [
  { productVersionId: 'prd-anxin-med-v3.2', sourceId: 'src-official', label: '國泰和人壽｜安心久久住院醫療 v3.2' },
  { productVersionId: 'prd-shouhu-ci-v2.0', sourceId: 'src-official', label: '新光安泰人壽｜守護一生重大傷病 v2.0' },
  { productVersionId: 'prd-lehuo-reimb-v1.4', sourceId: 'src-official', label: '富達康人壽｜樂活實支實付附約 v1.4' },
  { productVersionId: 'prd-pingan-acc-v2.3', sourceId: 'src-official', label: '國泰和人壽｜平安意外傷害險 v2.3' },
];

const item = (id: string, target: number, title: string, type: string, status: DocumentItem['status'], review: DocumentItem['reviewState'], pages: number | null, size: number, days: number): DocumentItem => ({
  id,
  productVersionId: TARGETS[target].productVersionId,
  documentTitle: title,
  documentType: type,
  mimeType: 'application/pdf',
  fileSizeBytes: size,
  status,
  pageCount: pages,
  createdAt: daysAgo(days),
  reviewState: review,
  productLabel: TARGETS[target].label,
});

const seed = (): DocumentItem[] => [
  item('doc-prd-anxin-med-v3.2', 0, '安心久久住院醫療 保單條款（v3.2）', 'policy_wording', 'ready', 'pending_review', 4, 1_843_200, 0),
  item('doc-prd-shouhu-ci-v2.0', 1, '守護一生重大傷病 保單條款（v2.0）', 'policy_wording', 'ready', 'reviewed', 3, 2_150_400, 2),
  item('doc-upload-processing', 2, '樂活實支實付附約 要保書', 'application_form', 'processing', 'unknown', null, 620_000, 0),
  item('doc-upload-failed', 3, '平安意外傷害險 給付項目表', 'benefit_schedule', 'failed', 'unknown', null, 4_300_000, 1),
  item('doc-upload-rejected', 2, '樂活實支實付附約 給付項目表', 'benefit_schedule', 'ready', 'rejected', 2, 910_000, 6),
];

const SAMPLE_TEXT = [
  '第一頁（示範辨識文字）\n本保險單條款、附著的要保書、批註及其他約定書，均為本保險契約的構成部分。',
  '第二頁（示範辨識文字）\n本契約生效日起三十日為等待期間。等待期間內發生的疾病，本公司不負給付保險金的責任。',
  '第三頁（示範辨識文字）\n被保險人住院治療時，本公司按其實際住院日數給付住院醫療保險金。',
  '第四頁（示範辨識文字）\n被保險人因下列原因所致的住院或手術，本公司不負給付責任：投保前已存在的疾病……',
];
const SAMPLE_CONFIDENCE = [0.97, 0.91, 0.84, 0.62];

/** Sample documents kept on the device; simulates upload progress and OCR states. */
export class MockDocumentRepository implements DocumentRepository {
  private read(): DocumentItem[] {
    const stored = readJson<DocumentItem[] | null>(KEY, null);
    if (stored) return stored;
    const initial = seed();
    writeJson(KEY, initial);
    return initial;
  }

  async list(signal?: AbortSignal): Promise<DocumentItem[]> {
    await mockDelay(signal);
    return this.read();
  }

  async get(documentId: string, signal?: AbortSignal): Promise<DocumentItem | null> {
    await mockDelay(signal);
    return this.read().find((document) => document.id === documentId) ?? null;
  }

  async listPages(documentId: string, limit: number, offset: number, signal?: AbortSignal): Promise<DocumentPage[]> {
    await mockDelay(signal, 200);
    const document = this.read().find((candidate) => candidate.id === documentId);
    const count = document?.pageCount ?? 0;
    return Array.from({ length: Math.max(0, Math.min(limit, count - offset)) }, (_, index) => {
      const page = offset + index;
      return {
        pageNumber: page + 1,
        extractedText: SAMPLE_TEXT[page % SAMPLE_TEXT.length],
        extractionConfidence: SAMPLE_CONFIDENCE[page % SAMPLE_CONFIDENCE.length],
      };
    });
  }

  async listUploadTargets(signal?: AbortSignal): Promise<UploadTarget[]> {
    await mockDelay(signal, 0);
    return TARGETS;
  }

  async upload(input: UploadInput, onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<DocumentItem> {
    for (const fraction of [0.15, 0.4, 0.65, 0.9, 1]) {
      await mockDelay(signal, 260);
      onProgress(fraction);
    }
    const created: DocumentItem = {
      id: newId('doc'),
      productVersionId: input.productVersionId,
      documentTitle: input.documentTitle,
      documentType: input.documentType,
      mimeType: 'application/pdf',
      fileSizeBytes: input.file.size,
      status: 'processing',
      pageCount: null,
      createdAt: new Date().toISOString(),
      reviewState: 'unknown',
      productLabel: TARGETS.find((target) => target.productVersionId === input.productVersionId)?.label ?? null,
    };
    writeJson(KEY, [created, ...this.read()]);
    return created;
  }

  async startOcr(documentId: string): Promise<void> {
    await mockDelay();
    writeJson(KEY, this.read().map((document) => (document.id === documentId ? { ...document, status: 'processing' as const } : document)));
  }
}
