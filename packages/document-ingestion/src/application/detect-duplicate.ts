export type ExistingDocumentHash = { documentId: string; sha256: string };

export function findExactDuplicate(
  sha256: string,
  existing: ExistingDocumentHash[],
): ExistingDocumentHash | undefined {
  if (!/^[a-f0-9]{64}$/i.test(sha256)) throw new Error('Invalid SHA-256 hash');
  return existing.find((item) => item.sha256.toLowerCase() === sha256.toLowerCase());
}
