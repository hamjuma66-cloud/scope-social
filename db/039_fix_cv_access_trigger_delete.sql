create or replace function private.sync_scope_professional_cv_access()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.scope_professional_cv_access where user_id = old.user_id;
    return old;
  end if;

  if new.cv_storage_path is null or new.cv_storage_path = '' then
    delete from public.scope_professional_cv_access where user_id = new.user_id;
    return new;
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
