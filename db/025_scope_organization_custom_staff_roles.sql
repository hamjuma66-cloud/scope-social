alter table public.scope_organization_staff
  add column if not exists custom_role_id uuid
  references public.scope_organization_staff_roles(id) on delete set null;
create index if not exists scope_organization_staff_custom_role_idx
  on public.scope_organization_staff(custom_role_id);