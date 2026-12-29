export type ProductLineageRelationship = 'successor' | 'renamed' | 'replacement' | 'related';
export type ProductLineageLink = {
  predecessorProductId: string;
  successorProductId: string;
  relationship: ProductLineageRelationship;
  rationale?: string;
  status: 'pending_review' | 'reviewed' | 'rejected';
};
