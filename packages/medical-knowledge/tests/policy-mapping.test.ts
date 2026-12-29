import { describe, expect, it } from 'vitest';
import { visiblePolicyMappings } from '../src/application/map-policy-evidence';

describe('visiblePolicyMappings', () => {
  it('keeps candidate mappings visibly distinct from reviewed mappings', () => {
    const items = [
      { conceptId: 'a', clauseId: '1', mappingType: 'benefit_reference', status: 'candidate' as const, productVersionId: 'v', documentId: 'd', pageNumber: 1 },
      { conceptId: 'b', clauseId: '2', mappingType: 'benefit_reference', status: 'rejected' as const, productVersionId: 'v', documentId: 'd', pageNumber: 2 },
    ];
    expect(visiblePolicyMappings(items)).toHaveLength(1);
    expect(visiblePolicyMappings(items)[0].status).toBe('candidate');
  });
});
