-- RLS-protected CV pointer: visible only to owner, public-CV viewers, or approved recruiters.
create table if not exists public.scope_professional_cv_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  storage_path text not null,
  file_name text,
  updated_at timestamptz not null default now()
);

alter table public.scope_professional_cv_access enable row level security;
revoke all on public.scope_professional_cv_access from anon, authenticated;
grant select, insert, update, delete on public.scope_professional_cv_access to authenticated;

drop policy if exists scope_professional_cv_access_read on public.scope_professional_cv_access;
create policy scope_professional_cv_access_read
on public.scope_professional_cv_access for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.scope_professional_profiles_public p
    where p.user_id = scope_professional_cv_access.user_id
      and p.profile_visibility in ('public','members_only')
      and p.cv_visibility = 'public'
  )
  or exists (
    select 1 from public.scope_professional_access_requests ar
    where ar.candidate_id = scope_professional_cv_access.user_id
      and ar.recruiter_id = (select auth.uid())
      and ar.request_status = 'approved'
      and (ar.expires_at is null or ar.expires_at > now())
  )
);

drop policy if exists scope_professional_cv_access_owner_insert on public.scope_professional_cv_access;
create policy scope_professional_cv_access_owner_insert
on public.scope_professional_cv_access for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists scope_professional_cv_access_owner_update on public.scope_professional_cv_access;
create policy scope_professional_cv_access_owner_update
on public.scope_professional_cv_access for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists scope_professional_cv_access_owner_delete on public.scope_professional_cv_access;
create policy scope_professional_cv_access_owner_delete
on public.scope_professional_cv_access for delete to authenticated
using (user_id = (select auth.uid()));

create or replace function private.sync_scope_professional_cv_access()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' or new.cv_storage_path is null or new.cv_storage_path = '' then
    delete from public.scope_professional_cv_access where user_id = case when tg_op = 'DELETE' then old.user_id else new.user_id end;
    if tg_op = 'DELETE' then return old; else return new; end if;
  end if;

  insert into public.scope_professional_cv_access(user_id,storage_path,file_name,updated_at)
  values(new.user_id,new.cv_storage_path,new.cv_file_name,coalesce(new.updated_at,now()))
  on conflict(user_id) do update set
    storage_path=excluded.storage_path,
    file_name=excluded.file_name,
    updated_at=excluded.updated_at;
  return new;
end;
$$;

revoke all on function private.sync_scope_professional_cv_access() from public, anon, authenticated;

drop trigger if exists scope_professional_cv_access_sync on public.scope_professional_profiles;
create trigger scope_professional_cv_access_sync
after insert or update of cv_storage_path, cv_file_name, updated_at or delete
on public.scope_professional_profiles
for each row execute function private.sync_scope_professional_cv_access();

insert into public.scope_professional_cv_access(user_id,storage_path,file_name,updated_at)
select user_id,cv_storage_path,cv_file_name,coalesce(updated_at,now())
from public.scope_professional_profiles
where cv_storage_path is not null and cv_storage_path <> ''
on conflict(user_id) do update set
  storage_path=excluded.storage_path,
  file_name=excluded.file_name,
  updated_at=excluded.updated_at;

drop policy if exists scope_professional_cv_read on storage.objects;
create policy scope_professional_cv_read
on storage.objects for select to authenticated
using (
  bucket_id = 'scope-professional-documents'
  and exists (
    select 1 from public.scope_professional_cv_access a
    where a.storage_path = storage.objects.name
  )
);
