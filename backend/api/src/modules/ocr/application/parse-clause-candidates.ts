import type { ClauseCandidate, NormalizedOcrPage } from "../domain/ocr-result.js";

const ARTICLE = /^\s*第\s*([一二三四五六七八九十百千零〇0-9]+)\s*條\s*(.*)$/;
const CHAPTER = /^\s*第\s*([一二三四五六七八九十百千零〇0-9]+)\s*章\s*(.*)$/;
const SECTION = /^\s*第\s*([一二三四五六七八九十百千零〇0-9]+)\s*節\s*(.*)$/;

export const CLAUSE_PARSER_VERSION = "tw-insurance-structure-0.1.0";

export function parseClauseCandidates(pages: readonly NormalizedOcrPage[]): ClauseCandidate[] {
  const ordered = [...pages].sort((a, b) => a.pageNumber - b.pageNumber);
  const lines = ordered.flatMap((page) =>
    page.text.split(/\r?\n/).map((line) => ({ line: line.trim(), page }))
  );

  const candidates: ClauseCandidate[] = [];
  let current: {
    code: string | null;
    title: string | null;
    type: ClauseCandidate["clauseType"];
    pageNumber: number;
    confidence: number | null;
    lines: string[];
  } | null = null;

  const flush = () => {
    if (!current) return;
    const clauseText = current.lines.join("\n").trim();
    if (clauseText) {
      candidates.push({
        clauseCode: current.code,
        clauseTitle: current.title,
        clauseText,
        clauseType: current.type,
        sourcePageNumber: current.pageNumber,
        sequenceNumber: candidates.length + 1,
        confidence: current.confidence,
        reviewStatus: current.confidence !== null && current.confidence < 0.7
          ? "needs_review"
          : "unreviewed"
      });
    }
    current = null;
  };

  for (const { line, page } of lines) {
    if (!line) {
      if (current) current.lines.push("");
      continue;
    }
    const match = line.match(ARTICLE) ?? line.match(CHAPTER) ?? line.match(SECTION);
    if (match) {
      flush();
      const type: ClauseCandidate["clauseType"] = line.match(ARTICLE)
        ? "article"
        : line.match(CHAPTER) ? "chapter" : "section";
      current = {
        code: `${type === "article" ? "第" : type === "chapter" ? "第" : "第"}${match[1]}${type === "article" ? "條" : type === "chapter" ? "章" : "節"}`,
        title: match[2]?.trim() || null,
        type,
        pageNumber: page.pageNumber,
        confidence: page.confidence,
        lines: [line]
      };
    } else if (current) {
      current.lines.push(line);
      if (page.confidence !== null && (current.confidence === null || page.confidence < current.confidence)) {
        current.confidence = page.confidence;
      }
    }
  }
  flush();

  return candidates;
}
