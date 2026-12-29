-- Grants table privileges to authenticated users, while Sprint 1 RLS
-- policies continue to restrict these tables to reviewer/admin.
-- Apply only after Sprint 1 migration.
begin;

grant select, insert, update on public.product_documents to authenticated;
grant select, insert, update, delete on public.document_pages to authenticated;

-- Do not grant sequence or broad schema privileges here.
-- The existing Sprint 1 policies `documents_staff_only` and `pages_staff_only`
-- remain the row-level security boundary.

commit;
