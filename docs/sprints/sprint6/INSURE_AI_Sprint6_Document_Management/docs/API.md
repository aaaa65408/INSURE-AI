# Sprint 6 API contract

All endpoints require `Authorization: Bearer <access_token>`.

## POST /api/v1/documents/upload-sessions
Reviewer/admin only.
```json
{
  "productVersionId": "uuid",
  "sourceId": "uuid",
  "documentTitle": "商品條款",
  "documentType": "policy_wording",
  "mimeType": "application/pdf",
  "fileSizeBytes": 123456
}
```
Returns document metadata plus `{ bucket, path, token }` for direct Storage upload.
Allowed `documentType`: `policy_wording`, `application_form`, `benefit_schedule`, `other`.
Maximum size: 30 MiB.

## POST /api/v1/documents/:documentId/complete
Reviewer/admin only. Checks that the object exists in private bucket, then changes status to `processing`.
This is an upload-presence check only, not malware/content validation.

## GET /api/v1/documents/:documentId
Reviewer/admin only. Returns metadata, no raw OCR text.

## POST /api/v1/documents/:documentId/download-url
Reviewer/admin only. Returns a signed download URL valid for 60 seconds.

## GET /api/v1/documents/:documentId/pages?limit=20&offset=0
Reviewer/admin only. Returns page number and extracted text for a bounded page range.
Maximum limit 50. OCR text is restricted content; do not log it or send it to analytics.
