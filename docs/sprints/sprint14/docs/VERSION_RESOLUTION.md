# Version Resolution Rules

Inputs may include product ID, policy number reference (never store unnecessary full identifiers), contract start date, event date, endorsement dates and uploaded document clues.

Resolution:
1. Match exact product identity where possible.
2. Filter versions using reviewed contract/writing effective metadata and relevant transition provisions.
3. Check endorsements and policy-specific amendments.
4. If multiple versions remain, return `ambiguous`.
5. If no reliable version exists, return `unresolved`.
6. Never silently fall back to the latest version.

Statuses:
- `resolved`: one version supported by reviewed evidence.
- `ambiguous`: multiple plausible versions.
- `unresolved`: insufficient reliable evidence.
- `conflict`: source records contradict one another.

The engine must return the evidence and unresolved facts that caused its status.
