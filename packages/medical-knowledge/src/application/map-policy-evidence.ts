export type PolicyMapping = {
  conceptId: string;
  clauseId: string;
  mappingType: string;
  status: 'candidate' | 'reviewed' | 'rejected' | 'retired';
  productVersionId: string;
  documentId: string;
  pageNumber: number;
};

export function visiblePolicyMappings(items: PolicyMapping[]): PolicyMapping[] {
  // Candidate links may be displayed as unverified leads, never as confirmed coverage.
  return items.filter((item) => item.status === 'reviewed' || item.status === 'candidate');
}
