const MAX_BYTES = 30 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.tif', '.tiff']);

export type UploadValidation = { valid: boolean; errors: string[] };

export function validateUpload(input: {
  filename: string;
  sizeBytes: number;
  signatureMime?: string;
}): UploadValidation {
  const errors: string[] = [];
  const extension = input.filename.toLocaleLowerCase().match(/\.[^.]+$/)?.[0] ?? '';

  if (!ALLOWED_EXTENSIONS.has(extension)) errors.push('unsupported_extension');
  if (!Number.isSafeInteger(input.sizeBytes) || input.sizeBytes <= 0 || input.sizeBytes > MAX_BYTES) {
    errors.push('invalid_file_size');
  }
  if (input.signatureMime && !['application/pdf', 'image/png', 'image/jpeg', 'image/tiff'].includes(input.signatureMime)) {
    errors.push('unsupported_file_signature');
  }
  return { valid: errors.length === 0, errors };
}
