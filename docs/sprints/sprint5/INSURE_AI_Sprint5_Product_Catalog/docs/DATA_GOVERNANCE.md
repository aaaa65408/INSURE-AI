# Product data governance

## Required provenance
For each product record:
- insurer and category matched to authoritative company identity
- product name and product code, if published
- source record URL and source publisher
- source access method and permission status
- first/last sales dates only when supported by evidence
- verification status, reviewer, and verification timestamp

For each version:
- approval or filing number, if available
- contract wording effective-from/effective-to dates
- sales-from/sales-to dates (not interchangeable with contract dates)
- source document URL and SHA-256 hash when file is lawfully obtained
- version verification status and verification notes

## Permission handling
- `redistribution_allowed`: redistribution only within documented license scope.
- `excerpt_allowed`: do not store or expose full document text.
- `link_only`: retain metadata and link to the official source.
- `metadata_only`: retain only permitted bibliographic metadata.
- `unknown`: quarantine pending rights review.
- `prohibited`: do not ingest protected content.

A public download link does not by itself grant a right to republish the document.

## Verification
AI extraction is always `unverified` until reviewed against the source document.
Never infer missing product codes, filing numbers, effective dates, benefits, or exclusions.
Keep original source files immutable; corrected OCR/parser output creates a new processing revision.
