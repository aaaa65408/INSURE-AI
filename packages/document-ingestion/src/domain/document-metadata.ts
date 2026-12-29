export type DocumentMetadata = {
  companyName?: string;
  productName?: string;
  documentType?: 'policy_wording' | 'application' | 'brochure' | 'endorsement' | 'other';
  versionLabel?: string;
  publicationDate?: string;
  salesStartDate?: string;
  salesEndDate?: string;
  wordingEffectiveFrom?: string;
  wordingEffectiveTo?: string;
  sourceUrl?: string;
  permissionStatus: 'unknown' | 'metadata_only' | 'excerpt_allowed' | 'redistribution_allowed' | 'prohibited';
};
