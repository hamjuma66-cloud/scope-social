-- SCOPE migration 005: optional Creator Mode with verified-follower thresholds.
-- Run after the existing SCOPE membership, profiles, and follows migrations.
-- This migration does not activate Creator Mode for existing members.
begin;

alter table public.profiles
  add column if not exists creator_mode_enabled boolean not null default false;
alter table public.profiles
  add column if not exists creator_mode_enabled_at timestamptz;

-- Count distinct followers whose SCOPE accounts have confirmed email addresses.
create or replace function public.scope_creator_follower_count()
returns integer
language sql
stable
security definer
set search_path = public, auth
as $$
  select count(distinct f.follower_id)::integer
  from public.follows f
  join auth.users u on u.id = f.follower_id
  where f.following_id = auth.uid()
    and f.follower_id <> auth.uid()
    and u.email_confirmed_at is not null;
$$;

revoke all on function public.scope_creator_follower_count() from public;
grant execute on function public.scope_creator_follower_count() to authenticated;

-- Enforce the 500 verified-follower threshold even if a client attempts a direct profile update.
create or replace function public.scope_guard_creator_mode()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  verified_followers integer;
begin
  if tg_op = 'INSERT' then
    new.creator_mode_enabled := false;
    new.creator_mode_enabled_at := null;
    return new;
  end if;

  if new.creator_mode_enabled is distinct from old.creator_mode_enabled then
    if new.creator_mode_enabled then
      select count(distinct f.follower_id)::integer
        into verified_followers
      from public.follows f
      join auth.users u on u.id = f.follower_id
      where f.following_id = new.id
        and f.follower_id <> new.id
        and u.email_confirmed_at is not null;

      if coalesce(verified_followers, 0) < 500 then
        raise exception 'Creator Mode requires at least 500 followers with confirmed email addresses.';
      end if;

      new.creator_mode_enabled_at := coalesce(old.creator_mode_enabled_at, now());
    else
      new.creator_mode_enabled_at := null;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists scope_creator_mode_guard on public.profiles;
create trigger scope_creator_mode_guard
before insert or update of creator_mode_enabled on public.profiles
for each row execute function public.scope_guard_creator_mode();

-- Explicit opt-in RPC. Creator Mode remains off until the member chooses to enable it.
create or replace function public.scope_enable_creator_mode()
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  verified_followers integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required.';
  end if;

  verified_followers := public.scope_creator_follower_count();
  if coalesce(verified_followers, 0) < 500 then
    raise exception 'Creator Mode unlocks at 500 followers with confirmed email addresses. Current count: %.', coalesce(verified_followers, 0);
  end if;

  update public.profiles
  set creator_mode_enabled = true,
      creator_mode_enabled_at = coalesce(creator_mode_enabled_at, now())
  where id = auth.uid();

  if not found then
    raise exception 'Your SCOPE profile could not be found.';
  end if;

  return true;
end;
$$;

revoke all on function public.scope_enable_creator_mode() from public;
grant execute on function public.scope_enable_creator_mode() to authenticated;

commit;
