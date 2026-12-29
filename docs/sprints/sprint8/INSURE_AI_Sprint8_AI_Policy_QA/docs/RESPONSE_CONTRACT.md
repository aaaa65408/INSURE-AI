# Response contract

The API returns a typed object with:
- `status`: `answered` or `insufficient_evidence`
- `summary`, `explanation`
- `supportedFacts`, `missingFacts`, `caveats`
- `citations`: clause ID, source document title, selected version, page and article
- `requiresHumanReview`
- `confidence`: low / medium / high (model self-assessment only; not a probability)

The server reconstructs citation metadata from the retrieved evidence. The model cannot supply arbitrary page numbers or source names. A material answer without citations is rejected. A valid answer is still an explanatory aid, not an insurer's claim decision.
