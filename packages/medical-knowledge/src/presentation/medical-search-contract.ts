export const MEDICAL_SEARCH_CONTRACT = {
  nameSearch: { method: 'GET', path: '/v1/medical-knowledge/search' },
  codeLookup: { method: 'GET', path: '/v1/medical-knowledge/codes/:code' },
  responseRequirements: [
    'canonical concept name',
    'matched alias and match type',
    'code system and release',
    'effective dates',
    'source provenance',
    'review status',
  ],
} as const;
