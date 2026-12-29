# Sprint 5 API contract

All endpoints require `Authorization: Bearer <Supabase access token>`.

## GET /api/v1/catalog/companies
Returns active insurers ordered by company name.
Response: `{ "items": [{ "id", "companyCode", "companyName", "companyType", "officialWebsite" }] }`

## GET /api/v1/catalog/categories
Returns active insurance categories ordered by `sort_order`.
Response: `{ "items": [{ "id", "categoryCode", "categoryName", "insuranceLine", "parentId" }] }`

## GET /api/v1/catalog/products/:productId
Returns a verified product only, including company and category summary.
Unverified products are hidden by RLS and endpoint filtering.

## GET /api/v1/catalog/products/:productId/versions
Returns verified product versions, ordered by `contract_effective_from` descending.
Sales dates and contract wording effective dates are separate fields.
A discontinued product can still have valid in-force contract versions.
