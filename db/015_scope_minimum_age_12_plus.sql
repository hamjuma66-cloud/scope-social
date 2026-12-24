-- SCOPE minimum age policy update: 12+.
-- Keep the legacy is_adult column true only for backward compatibility with
-- existing application reads; age_12_plus is the actual eligibility flag.
alter table public.scope_age_verification
  add column if not exists age_12_plus boolean not null default true;

alter table public.scope_age_verification
  drop constraint if exists scope_age_verification_is_adult_check,
  drop constraint if exists scope_age_verification_method_check;

alter table public.scope_age_verification
  add constraint scope_age_verification_is_adult_legacy_check check (is_adult = true),
  add constraint scope_age_verification_age_12_plus_check check (age_12_plus = true),
  add constraint scope_age_verification_method_check
    check (method in ('signup_declaration','existing_member_self_declaration','signup_age_12_plus_declaration','existing_member_age_12_plus_declaration'));

update public.scope_age_verification set age_12_plus=true where age_12_plus is distinct from true;

drop policy if exists scope_age_verification_insert_own on public.scope_age_verification;
create policy scope_age_verification_insert_own
on public.scope_age_verification for insert to authenticated
with check (
  user_id=auth.uid()
  and age_12_plus=true
  and is_adult=true
  and method='existing_member_age_12_plus_declaration'
);

create or replace function public.scope_require_adult_signup()
returns trigger
language plpgsql
security definer
set search_path=pg_catalog,public,auth
as $$
declare v_confirmed text;
begin
  v_confirmed:=lower(coalesce(new.raw_user_meta_data->>'age_12_plus_confirmed','false'));
  if v_confirmed<>'true' then
    raise exception 'SCOPE requires members to be at least 12 years old.';
  end if;
  insert into public.scope_age_verification(user_id,is_adult,age_12_plus,method,confirmed_at)
  values(new.id,true,true,'signup_age_12_plus_declaration',now())
  on conflict(user_id) do update set age_12_plus=true;
  return new;
end;
$$;

revoke all on function public.scope_require_adult_signup() from public,anon,authenticated;
drop trigger if exists scope_require_adult_signup on auth.users;
create trigger scope_require_adult_signup
after insert on auth.users
for each row execute function public.scope_require_adult_signup();
