import type { NormalizedOcrPage } from "../domain/ocr-result.js";
import type {
  DocumentFileReader,
  OcrJobRepository,
  OcrProvider,
  PdfTextExtractor
} from "./ports/ocr-adapters.js";
import { CLAUSE_PARSER_VERSION, parseClauseCandidates } from "./parse-clause-candidates.js";

const MAX_PDF_BYTES = 30 * 1024 * 1024;
const MAX_PAGES = 500;
const MIN_TEXT_LENGTH = 20;

export class ProcessOcrJob {
  constructor(
    private readonly jobs: OcrJobRepository,
    private readonly files: DocumentFileReader,
    private readonly pdfText: PdfTextExtractor,
    private readonly ocr: OcrProvider
  ) {}

  async execute(workerId: string): Promise<boolean> {
    const job = await this.jobs.claimNextJob(workerId);
    if (!job) return false;

    let revisionId: string | null = null;
    try {
      const document = await this.jobs.getDocumentForJob(job.documentId);
      if (!document) throw new PermanentOcrError("DOCUMENT_NOT_FOUND");

      const bytes = await this.files.readPrivateDocument(job.documentId);
      if (bytes.byteLength === 0 || bytes.byteLength > MAX_PDF_BYTES) {
        throw new PermanentOcrError("PDF_SIZE_INVALID");
      }

      const embeddedPages = await this.pdfText.extractPages(bytes, MAX_PAGES);
      if (embeddedPages.length === 0 || embeddedPages.length > MAX_PAGES) {
        throw new PermanentOcrError("PDF_PAGE_COUNT_INVALID");
      }

      const needsOcr = embeddedPages
        .filter((page) => page.text.trim().length < MIN_TEXT_LENGTH)
        .map((page) => page.pageNumber);

      const recognized = needsOcr.length > 0
        ? await this.ocr.recognizePages(bytes, needsOcr, MAX_PAGES)
        : [];

      const pageMap = new Map<number, NormalizedOcrPage>();
      for (const page of embeddedPages) pageMap.set(page.pageNumber, page);
      for (const page of recognized) pageMap.set(page.pageNumber, page);
      const pages = [...pageMap.values()].sort((a, b) => a.pageNumber - b.pageNumber);

      if (pages.some((page) => page.pageNumber < 1 || page.pageNumber > MAX_PAGES)) {
        throw new PermanentOcrError("PAGE_NUMBER_INVALID");
      }

      revisionId = await this.jobs.createRevision({
        documentId: job.documentId,
        providerName: needsOcr.length ? this.ocr.providerName : "embedded-pdf-text",
        providerVersion: needsOcr.length ? this.ocr.providerVersion : null,
        parserVersion: CLAUSE_PARSER_VERSION,
        pageCount: pages.length
      });

      for (const page of pages) {
        const reviewStatus = page.confidence === null || page.confidence < 0.9
          ? "needs_review"
          : "unreviewed";
        await this.jobs.savePage(revisionId, page, reviewStatus);
      }

      const candidates = parseClauseCandidates(pages);
      for (const candidate of candidates) {
        await this.jobs.saveClauseCandidate(revisionId, job.documentId, candidate);
      }

      const scored = pages.map((page) => page.confidence).filter((value): value is number => value !== null);
      const average = scored.length
        ? scored.reduce((sum, value) => sum + value, 0) / scored.length
        : null;

      await this.jobs.completeRevision(revisionId, average, pages.length);
      await this.jobs.completeJob(job.id);
      return true;
    } catch (error) {
      const code = error instanceof PermanentOcrError
        ? error.code
        : "OCR_PROCESSING_FAILED";
      await this.jobs.failJob(job.id, code, !(error instanceof PermanentOcrError));
      return true;
    }
  }
}

class PermanentOcrError extends Error {
  constructor(public readonly code: string) {
    super(code);
  }
}
