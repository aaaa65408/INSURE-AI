import { buildClauses, DOCUMENTS, PAGE_COUNT, WORDING } from '@features/clauses/data/clauseFixtures';
import type { ClauseDocument, ClauseRepository } from '@features/clauses/domain/clauseModels';
import { mockDelay } from '@shared/utils/mockDelay';

/** Sample wording until the verified-clause retrieval API exists. */
export class MockClauseRepository implements ClauseRepository {
  async getDocument(documentId: string, signal?: AbortSignal): Promise<ClauseDocument | null> {
    await mockDelay(signal);
    const fixture = DOCUMENTS.find((item) => `doc-${item.versionId}` === documentId);
    if (!fixture) return null;
    const clauses = buildClauses(WORDING[fixture.kind]);
    return {
      documentId,
      title: `保單條款（${fixture.versionLabel}）`,
      productId: fixture.productId,
      productName: fixture.productName,
      companyName: fixture.companyName,
      versionLabel: fixture.versionLabel,
      verified: fixture.verified,
      licenseRestricted: fixture.restricted,
      sourceLabel: '示範條款（非保險公司正式條款）',
      sourceUrl: null,
      pageCount: PAGE_COUNT,
      // The text of a restricted document never leaves the data layer.
      clauses: fixture.restricted ? clauses.map((clause) => ({ ...clause, text: '' })) : clauses,
    };
  }
}

export const clauseRepository: ClauseRepository = new MockClauseRepository();
