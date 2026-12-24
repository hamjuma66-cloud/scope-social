alter table public.profiles
  add column if not exists creator_mode_enabled boolean not null default false;

create or replace function public.scope_creator_follower_count()
returns integer language sql stable security definer
set search_path = pg_catalog, public, private, auth
as $$
  select count(*)::integer
  from public.follows f join auth.users u on u.id=f.follower_id
  where f.following_id=auth.uid()
    and u.email_confirmed_at is not null
    and not private.scope_is_platform_owner(f.follower_id)
    and not private.scope_is_blocked_between(auth.uid(),f.follower_id);
$$;

create or replace function public.scope_enable_creator_mode()
returns boolean language plpgsql security definer
set search_path = pg_catalog, public, private, auth
as $$
declare v_count integer;
begin
  if auth.uid() is null then raise exception 'Sign in to enable Creator Mode.' using errcode='42501'; end if;
  if private.scope_is_platform_owner(auth.uid()) then raise exception 'The private platform owner account cannot activate public Creator Mode.' using errcode='42501'; end if;
  v_count:=public.scope_creator_follower_count();
  if v_count<500 then return false; end if;
  update public.profiles set creator_mode_enabled=true,creator_badge=true where id=auth.uid();
  return found;
end;
$$;

revoke all on function public.scope_creator_follower_count() from public,anon;
revoke all on function public.scope_enable_creator_mode() from public,anon;
grant execute on function public.scope_creator_follower_count() to authenticated;
grant execute on function public.scope_enable_creator_mode() to authenticated;