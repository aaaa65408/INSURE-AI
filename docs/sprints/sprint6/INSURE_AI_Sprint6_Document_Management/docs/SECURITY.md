# Document security and rights

- Bucket `policy-documents` must remain private.
- Original files must not be exposed through public URLs.
- Only reviewer/admin can create upload sessions, complete uploads, and request download URLs.
- Agent access to document content is not enabled in this Sprint. A future policy must distinguish public/licensed reference material from restricted internal documents.
- Only `redistribution_allowed` is accepted for full-document upload in this Sprint. Legal review must confirm the license covers storage, OCR, indexing, and user access.
- Signed upload/download tokens are short-lived secrets; never log them.
- Do not accept client-provided file path. Server generates opaque object paths.
- Do not trust client SHA-256; a worker must calculate it from bytes.
- Do not log PDF contents, OCR text, medical records, access tokens, or signed URLs.
- Production needs malware scanning, PDF parser sandboxing, content-type sniffing, file size/page limits, retention/deletion policy, backup controls, audit trails, and penetration testing.
