# API Contract — Sprint 2

Base path: `/api/v1`

## GET /health
Returns process liveness. This is not a database readiness check.

## GET /api/v1/catalog/products
Query:
- `keyword` optional, 1–80 characters
- `categoryCode` optional, 1–30 characters
- `limit` optional, integer 1–50; default 20
- `offset` optional, integer 0 or greater; default 0

Response:
```json
{
  "items": [],
  "page": { "limit": 20, "offset": 0, "total": 0 }
}
```

No product records are seeded in this API scaffold. Real product data must be imported
with provenance, source permission status, document version, and effective dates.
