import type { PdfTextExtractor } from "../application/ports/ocr-adapters.js";
import type { NormalizedOcrPage } from "../domain/ocr-result.js";

/**
 * Test adapter only. It expects UTF-8 text with form-feed page separators.
 * It does NOT parse PDF binary files and must never be wired into production.
 */
export class TextOnlyPdfExtractor implements PdfTextExtractor {
  async extractPages(fileBytes: Uint8Array, maxPages: number): Promise<NormalizedOcrPage[]> {
    const text = new TextDecoder().decode(fileBytes);
    return text.split("\f").slice(0, maxPages).map((pageText, index) => ({
      pageNumber: index + 1,
      text: pageText,
      confidence: null,
      rawConfidence: null,
      languageCode: "zh-TW",
      providerName: "text-fixture",
      extractionMethod: "embedded_text"
    }));
  }
}
