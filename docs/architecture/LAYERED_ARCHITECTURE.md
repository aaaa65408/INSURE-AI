# INSURE AI layered architecture

## Monorepo boundaries
- `apps/android-client`: React + TypeScript + Capacitor Android client.
- `backend/api`: Fastify HTTP API and Supabase adapters.
- `packages/*`: isolated domain/application foundations from Sprints 9–14.
- `supabase/migrations`: one authoritative, ordered migration sequence.

## Dependency rules
- Domain packages must not import React, Capacitor, Supabase SDK, HTTP clients, or LLM SDKs.
- Presentation code calls application use cases; it does not issue SQL or call Supabase directly.
- Application code depends on ports/interfaces, not vendor SDKs.
- Data/infrastructure adapters implement those ports.
- Feature packages must communicate through public exports/contracts, not each other's internal paths.
- AI output is advisory and cannot publish or alter verified policy data.

## Important distinction
This is an integration workspace, not a production-ready release. Some Sprint 9–14 packages are staged as isolated modules and are not yet connected to database adapters or HTTP routes.
