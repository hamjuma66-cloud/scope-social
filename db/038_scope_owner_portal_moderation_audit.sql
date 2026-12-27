-- Immutable, owner-only audit trail for portal moderation removals.
create table if not exists public.scope_owner_moderation_audit (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  target_table text not null check (target_table in ('scope_portal_posts','scope_portal_post_comments')),
  target_id uuid not null,
  action text not null check (action = 'delete'),
  portal_id uuid references public.scope_portals(id) on delete set null,
  parent_id uuid,
  created_at timestamptz not null default now()
);
alter table public.scope_owner_moderation_audit enable row level security;
revoke all on table public.scope_owner_moderation_audit from anon, authenticated;
grant select on table public.scope_owner_moderation_audit to authenticated;
drop policy if exists scope_owner_moderation_audit_read on public.scope_owner_moderation_audit;
create policy scope_owner_moderation_audit_read on public.scope_owner_moderation_audit
  for select to authenticated using (public.scope_is_owner());

create or replace function private.scope_log_owner_portal_moderation()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_portal_id uuid;
  v_parent_id uuid;
  v_target_id uuid;
begin
  if not public.scope_is_owner() then
    return old;
  end if;
  v_target_id := old.id;
  if tg_table_name = 'scope_portal_posts' then
    v_portal_id := old.portal_id;
    v_parent_id := null;
  elsif tg_table_name = 'scope_portal_post_comments' then
    v_parent_id := old.post_id;
    select p.portal_id into v_portal_id
    from public.scope_portal_posts p
    where p.id = old.post_id;
  else
    return old;
  end if;
  insert into public.scope_owner_moderation_audit
    (owner_id,target_table,target_id,action,portal_id,parent_id)
  values
    (auth.uid(),tg_table_name,v_target_id,'delete',v_portal_id,v_parent_id);
  return old;
end;
$function$;
revoke all on function private.scope_log_owner_portal_moderation() from public, anon, authenticated;

drop trigger if exists scope_owner_audit_portal_post_delete on public.scope_portal_posts;
create trigger scope_owner_audit_portal_post_delete
  after delete on public.scope_portal_posts
  for each row execute function private.scope_log_owner_portal_moderation();

drop trigger if exists scope_owner_audit_portal_comment_delete on public.scope_portal_post_comments;
create trigger scope_owner_audit_portal_comment_delete
  after delete on public.scope_portal_post_comments
  for each row execute function private.scope_log_owner_portal_moderation();
