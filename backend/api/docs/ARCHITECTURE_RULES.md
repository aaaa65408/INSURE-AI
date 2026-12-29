# Backend dependency rules

## Layer direction
- HTTP/presentation → application use cases
- application → domain
- domain → no framework, database, network, or vendor SDK
- infrastructure → implements domain/application ports
- bootstrap → composition root; may know concrete implementations

## Module boundaries
- A module exposes only its `index.ts` public facade.
- Other modules must not import internal file paths.
- Cross-module calls go through public use cases/facades or stable shared contracts.
- Do not share database models as domain entities.

## Request lifecycle
1. HTTP adapter validates input.
2. Application use case executes.
3. Domain types enforce invariants.
4. Repository port provides data.
5. HTTP adapter maps result to response DTO.

## Non-functional requirements before production
Authentication, authorization, rate limiting, request size limits, CORS allowlist,
structured logs, redaction, audit trails, timeout policy, health/readiness probes,
database connection management, backup/restore drills, and security testing.
