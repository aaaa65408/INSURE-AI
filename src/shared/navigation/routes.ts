const withQuery = (path: string, query: Record<string, string | undefined>): string => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value) params.set(key, value);
  const text = params.toString();
  return text ? `${path}?${text}` : path;
};

/** Single place for in-app paths so features can link to each other without importing each other. */
export const routes = {
  home: '/',
  signIn: '/sign-in',
  recent: '/recent',
  search: (q?: string, tab?: string) => withQuery('/search', { q, tab }),
  catalog: '/catalog',
  product: (productId: string) => `/catalog/${encodeURIComponent(productId)}`,
  clauses: (documentId: string, clauseId?: string) =>
    withQuery(`/clauses/${encodeURIComponent(documentId)}`, { clause: clauseId }),
  assistant: (question?: string) => withQuery('/assistant', { q: question }),
  claims: '/claims',
  claimNew: (productId?: string) => withQuery('/claims/new', { product: productId }),
  claim: (caseId: string) => `/claims/${encodeURIComponent(caseId)}`,
  compare: '/compare',
  medical: (q?: string) => withQuery('/medical', { q }),
  regulations: '/regulations',
  regulation: (lawId: string, articleNo?: string) =>
    withQuery(`/regulations/${encodeURIComponent(lawId)}`, { article: articleNo }),
  documents: '/documents',
  document: (documentId: string) => `/documents/${encodeURIComponent(documentId)}`,
  favorites: '/favorites',
  notifications: '/notifications',
  settings: '/settings',
  more: '/more',
} as const;
