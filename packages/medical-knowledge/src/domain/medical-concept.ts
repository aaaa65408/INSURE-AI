export type MedicalConceptType = 'disease' | 'procedure' | 'finding' | 'other';

export type MedicalConcept = {
  id: string;
  type: MedicalConceptType;
  canonicalName: string;
  description?: string;
  status: 'pending_review' | 'reviewed' | 'retired';
};
