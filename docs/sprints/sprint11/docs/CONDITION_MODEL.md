# Condition Model

Each extracted policy condition must be normalized into a typed condition:
- `diagnosis_definition`
- `procedure_definition`
- `hospitalization`
- `waiting_period`
- `exclusion`
- `benefit_limit`
- `required_document`
- `other`

A condition contains:
- stable condition ID
- human-readable description
- evaluation operator and expected value (where safely machine-evaluable)
- required fact keys
- exact source citation(s)
- review status and reviewer metadata

Natural-language clause interpretation must be reviewed before it becomes a deterministic rule. AI-generated candidates are never executable rules by default.
