-- Creator Mode is available to every account, including the platform owner,
-- once it reaches the same 500 genuine-follower threshold.
create or replace function public.scope_enable_creator_mode()
returns boolean
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private', 'auth'
as $function$
declare
  v_count integer;
begin
  if auth.uid() is null then
    raise exception 'Sign in to enable Creator Mode.' using errcode = '42501';
  end if;

  v_count := public.scope_creator_follower_count();
  if v_count < 500 then
    return false;
  end if;

  update public.profiles
     set creator_mode_enabled = true,
         creator_badge = true
   where id = auth.uid();

  return found;
end;
$function$;
