import { describe, expect, it } from 'vitest';
import { normalizeQuery } from '../src/shared/application/normalize-query';

describe('normalizeQuery', () => {
  it('normalizes full-width punctuation and enforces verified-only bounded results', () => {
    const query = normalizeQuery('請問　心肌梗塞，住院？', { verifiedOnly: true, limit: 999 });
    expect(query.normalizedText).toContain('心肌梗塞');
    expect(query.filters.verifiedOnly).toBe(true);
    expect(query.filters.limit).toBe(50);
  });
});
