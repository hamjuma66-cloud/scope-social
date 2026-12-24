-- Repair the member project showcase and initialise the founder-only finance ledger.
-- The existing scope_projects table is the canonical member-project table.

grant select, insert, update, delete on table public.scope_projects to authenticated;
revoke all on table public.scope_projects from anon;

drop policy if exists scope_projects_member_select on public.scope_projects;
create policy scope_projects_member_select
  on public.scope_projects
  for select
  to authenticated
  using (
    created_by = (select auth.uid())
    or not private.scope_is_blocked_between((select auth.uid()), created_by)
  );

drop policy if exists scope_projects_member_insert on public.scope_projects;
create policy scope_projects_member_insert
  on public.scope_projects
  for insert
  to authenticated
  with check (created_by = (select auth.uid()));

drop policy if exists scope_projects_member_update on public.scope_projects;
create policy scope_projects_member_update
  on public.scope_projects
  for update
  to authenticated
  using (created_by = (select auth.uid()))
  with check (created_by = (select auth.uid()));

drop policy if exists scope_projects_member_delete on public.scope_projects;
create policy scope_projects_member_delete
  on public.scope_projects
  for delete
  to authenticated
  using (created_by = (select auth.uid()));

create index if not exists scope_projects_created_at_idx
  on public.scope_projects (created_at desc);
create index if not exists scope_projects_created_by_idx
  on public.scope_projects (created_by);

create table if not exists public.scope_finance_ledger (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null check (entry_type in ('income', 'expense')),
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'KES' check (currency ~ '^[A-Z]{3}$'),
  description text not null default '',
  created_at timestamptz not null default now()
);

alter table public.scope_finance_ledger enable row level security;
revoke all on table public.scope_finance_ledger from anon, authenticated;
grant select on table public.scope_finance_ledger to authenticated;

drop policy if exists scope_finance_ledger_owner_read on public.scope_finance_ledger;
create policy scope_finance_ledger_owner_read
  on public.scope_finance_ledger
  for select
  to authenticated
  using (public.scope_is_owner());

create index if not exists scope_finance_ledger_created_at_idx
  on public.scope_finance_ledger (created_at desc);

comment on table public.scope_finance_ledger is
  'Founder-only financial ledger. Authenticated members cannot read it unless public.scope_is_owner() returns true.';
