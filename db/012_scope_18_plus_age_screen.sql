-- SCOPE is an adults-only social platform. New signups must affirm 18+.
create table if not exists public.scope_age_verification(user_id uuid primary key references auth.users(id) on delete cascade,is_adult boolean not null default true check(is_adult=true),method text not null check(method in('signup_declaration','existing_member_self_declaration')),confirmed_at timestamptz not null default now());
alter table public.scope_age_verification enable row level security;
drop policy if exists scope_age_verification_read_own on public.scope_age_verification;
create policy scope_age_verification_read_own on public.scope_age_verification for select to authenticated using(user_id=auth.uid());
drop policy if exists scope_age_verification_insert_own on public.scope_age_verification;
create policy scope_age_verification_insert_own on public.scope_age_verification for insert to authenticated with check(user_id=auth.uid() and is_adult=true and method='existing_member_self_declaration');
grant select,insert on public.scope_age_verification to authenticated;
create or replace function public.scope_require_adult_signup()
returns trigger language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare v_confirmed text;
begin
 v_confirmed:=lower(coalesce(new.raw_user_meta_data->>'adult_confirmed','false'));
 if v_confirmed<>'true' then raise exception 'SCOPE is restricted to adults aged 18 and above.';end if;
 insert into public.scope_age_verification(user_id,is_adult,method,confirmed_at) values(new.id,true,'signup_declaration',now()) on conflict(user_id) do nothing;
 return new;
end;$$;
revoke all on function public.scope_require_adult_signup() from public,anon,authenticated;
drop trigger if exists scope_require_adult_signup on auth.users;
create trigger scope_require_adult_signup after insert on auth.users for each row execute function public.scope_require_adult_signup();
