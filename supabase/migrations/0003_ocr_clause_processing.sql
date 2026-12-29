-- Apply after Sprint 1 and Sprint 6 migrations.
begin;

create table if not exists public.ocr_revisions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.product_documents(id) on delete cascade,
  revision_number integer not null check (revision_number > 0),
  provider_name text not null,
  provider_version text,
  parser_version text not null,
  status text not null default 'processing'
    check (status in ('processing','completed','failed','superseded')),
  language_code text,
  page_count integer check (page_count is null or page_count >= 0),
  average_confidence numeric(5,4)
    check (average_confidence is null or average_confidence between 0 and 1),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(document_id, revision_number)
);

alter table public.document_pages
  add column if not exists ocr_revision_id uuid
  references public.ocr_revisions(id) on delete cascade;
alter table public.document_pages
  add column if not exists ocr_status text not null default 'pending'
  check (ocr_status in ('pending','text_extracted','ocr_completed','needs_review','failed'));
alter table public.document_pages
  add column if not exists ocr_provider text;
alter table public.document_pages
  add column if not exists provider_confidence_raw numeric;
alter table public.document_pages
  add column if not exists review_status text not null default 'unreviewed'
  check (review_status in ('unreviewed','needs_review','verified','rejected'));
alter table public.document_pages
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;
alter table public.document_pages
  add column if not exists reviewed_at timestamptz;

alter table public.policy_clauses
  add column if not exists ocr_revision_id uuid
  references public.ocr_revisions(id) on delete set null;
alter table public.policy_clauses
  add column if not exists review_status text not null default 'unreviewed'
  check (review_status in ('unreviewed','needs_review','verified','rejected'));
alter table public.policy_clauses
  add column if not exists confidence numeric(5,4)
  check (confidence is null or confidence between 0 and 1);

create index if not exists ocr_revisions_document_idx
  on public.ocr_revisions(document_id, revision_number desc);
create index if not exists document_pages_revision_idx
  on public.document_pages(ocr_revision_id, page_number);
create index if not exists policy_clauses_revision_idx
  on public.policy_clauses(ocr_revision_id, sequence_number);

alter table public.ocr_revisions enable row level security;
create policy ocr_revisions_staff_only on public.ocr_revisions
  for all to authenticated
  using (app_private.is_staff())
  with check (app_private.is_staff());

grant select, insert, update on public.ocr_revisions to authenticated;
grant select, insert, update on public.ingestion_jobs to authenticated;

commit;
