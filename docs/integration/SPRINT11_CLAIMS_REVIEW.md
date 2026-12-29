# Sprint 11 Claims Engine — Required Correction

The current evaluator only checks `actual === expectedValue` for one fact key. It ignores `condition.type`, has no operators, no condition groups, and no domain-specific date/amount logic. This is not sufficient for claim analysis.

Before release:
- Add explicit operators: `equals`, `not_equals`, `in`, `not_in`, `gte`, `lte`, `date_before`, `date_after`, `between`, and domain-specific reviewed evaluators.
- Add clause-level logical groups: `ALL`, `ANY`, and explicitly modeled exceptions.
- Separate eligibility triggers, exclusions, waiting periods, benefit calculations and required-document checks.
- Treat missing/uncertain facts as `unknown`.
- A failed condition must not automatically imply total claim ineligibility unless the reviewed clause rule says that condition is mandatory and conjunctive.
- Store rule version, reviewer, exact source citation and evaluation trace.
- Do not calculate benefit amounts until currency, units, caps, offsets and coordination rules are modeled.
