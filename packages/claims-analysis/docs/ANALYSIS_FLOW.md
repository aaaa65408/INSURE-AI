# Claims Analysis Flow

1. Validate case facts and dates.
2. Resolve the exact policy/product and applicable wording version. If unresolved, stop short of a coverage conclusion.
3. Retrieve only verified clauses and reviewed medical mappings; candidate mappings remain visibly provisional.
4. Convert each applicable clause into explicit conditions: trigger, evidence required, exclusions, waiting period, limits and exceptions.
5. Evaluate each condition as `potentially_satisfied`, `not_satisfied`, `unknown` or `not_applicable`.
6. Produce a traceable result with clause citations and missing facts/documents.
7. Require human review for ambiguous wording, conflicting clauses, uncertain version selection or high-impact decisions.

## Evaluation policy
- Missing evidence => `unknown`, not satisfied or approved.
- A diagnosis code alone does not prove diagnosis or policy-defined disease.
- A procedure code alone does not prove the performed operation meets a policy surgery schedule.
- NHI reimbursement status does not determine commercial insurance coverage.
- Contract terms and applicable law must be evaluated against relevant dates.
- Never sum benefits unless benefit coordination and policy limits are explicitly modeled.
