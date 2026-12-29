# Sprint 8 integration guide

## Request flow

`POST /api/v1/ai/policy-qa` → authenticate user → validate request → resolve verified historical version → retrieve verified clause evidence → build bounded prompt → call provider with timeout → validate structured output → discard any citation not present in retrieval set → return answer.

## Version selection

The caller must provide the policy contract start/issue date. The resolver selects a verified product version whose `contract_effective_from` / `contract_effective_to` contains that date. A product's `sales_from` / `sales_to` and `is_currently_offered` are not substitutes. If multiple versions overlap, none match, or dates are missing, the resolver must return an ambiguity/insufficient-evidence result rather than silently choosing the latest version.

This first version does not infer endorsement/rider changes, renewals, reinstatements, conversion, or event-date legal applicability. Those require explicit policy schedule and endorsement data in a later claims-analysis workflow.

## Evidence security

- Retrieval implementation must enforce authenticated-user RLS and return only `insurance_products.is_verified`, `product_versions.is_verified`, and `policy_clauses.is_verified` records.
- Do not use a service-role key in Android or ordinary user API requests.
- Never allow the model to query Supabase or arbitrary URLs directly.
- Do not include staff review notes, private source files, other users' data, or unverified OCR candidates in model context.
- A citation is accepted only when its `clauseId` exists in the evidence list returned for this request.
- Store only question metadata, prompt version, provider/model identifier, duration and safe error code. Avoid logging full question, policyholder identifiers, health details, retrieved clause text, or model response by default.

## LLM adapter

Implement `LlmProvider.generateStructured()` for the selected provider. It must support timeout/cancellation, bounded output tokens, no tools/function calling, and structured JSON output. Treat the model output as untrusted and validate it with `qaResponseSchema`. Provider refusal, timeout, malformed JSON, or invalid citations must fail closed.

## Search adapter

Implement `PolicyEvidenceRepository.searchVerifiedClauses()` with bounded `limit` (maximum 8). A first release may use PostgreSQL trigram/full-text plus metadata filters. Chinese clause search quality needs a real test corpus; do not assume English tokenization works for Chinese. Embeddings/pgvector can be added later behind the same interface.

## API registration

`registerPolicyQaRoutes(app, dependencies)` is intentionally dependency-injected. Register it in the existing backend composition root without replacing prior sprint route registration. Add rate limiting at the API gateway or Fastify plugin before production exposure.

## Product/legal safety

- Explain wording, do not promise claim approval or rejection.
- Contract text and applicable law can differ by contract date and facts; this module only answers based on the selected verified wording.
- Product discontinued from sale does not mean an existing contract ended.
- NHI reimbursement status does not establish private insurance coverage.
- If material facts or policy endorsements are missing, ask for them / abstain.
- Final claim determination belongs to the insurer under the contract and applicable law.
