# Security, Privacy and Rights

- Enforce upload authorization and per-user/staff access rules.
- Do not trust client MIME type or filename; inspect file signatures server-side.
- Scan uploads in a sandbox; protect against malformed PDFs, decompression bombs and parser exploits.
- Limit file size, page count, processing time and concurrency.
- Keep original files immutable and hash-identified.
- Keep service-role credentials server-side only.
- Store source URL, publisher, access date, license, permission status and attribution requirements.
- Publicly accessible documents are not automatically licensed for bulk copying or commercial redistribution.
- Do not ingest customer medical/identity records into the shared policy knowledge base.
- Logs should contain job IDs and error codes, not full document text or sensitive personal data.
