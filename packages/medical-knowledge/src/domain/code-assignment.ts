export type CodeAssignment = {
  id: string;
  conceptId: string;
  codeSystemId: string;
  code: string;
  displayName: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  status: 'pending_review' | 'reviewed' | 'retired';
};
