# Integration with Sprint 3 + Sprint 4

1. Keep Sprint 4 `src/bootstrap/create-app.ts` as the base.
2. Import `registerCatalogReadRoutes` from `../modules/catalog/index.js`.
3. Register it with the same `env` object used by Sprint 3 routes:
   `await registerCatalogReadRoutes(scope, env);`
4. Do not register a second handler for `GET /api/v1/catalog/products`; Sprint 3 already owns product search.
5. Add the product detail/version/company/category routes from this Sprint.
6. Merge Sprint 5 tests and data templates.
7. Run typecheck, lint and tests before connecting to a real development database.

Sprint 5 uses the existing Supabase tables from Sprint 1. It does not introduce a new migration.
