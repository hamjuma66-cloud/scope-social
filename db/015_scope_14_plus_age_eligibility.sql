-- SCOPE minimum age update: members must be at least 14 years old.
-- Keep the legacy is_adult column during rollout so the currently deployed
-- application remains compatible. The new is_eligible column is the canonical
-- eligibility marker. No date of birth is collected.
begin;

alter table public.scope_age_verification
  add column if not exists is_eligible boolean not null default true;

alter table public.scope_age_verification
  drop constraint if exists scope_age_verification_is_eligible_check;

alter table public.scope_age_verification
  add constraint scope_age_verification_is_eligible_check
  check (is_eligible = true);

drop policy if exists scope_age_verification_insert_own
  on public.scope_age_verification;
create policy scope_age_verification_insert_own
  on public.scope_age_verification
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and is_adult = true
    and is_eligible = true
    and method = 'existing_member_self_declaration'
  );

-- Accept the previous version temporarily so the already-deployed app remains
-- functional during the coordinated frontend/database rollout.
drop policy if exists scope_terms_acceptances_insert_own
  on public.scope_terms_acceptances;
create policy scope_terms_acceptances_insert_own
  on public.scope_terms_acceptances
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and terms_version in ('2026-12-24', '2026-12-24-14plus')
  );

create or replace function public.scope_require_adult_signup()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $$
declare
  v_eligible text;
  v_terms text;
begin
  -- age_eligible is used by the new 14+ client. adult_confirmed is accepted
  -- only for compatibility with the currently deployed older client.
  v_eligible := lower(coalesce(
    new.raw_user_meta_data->>'age_eligible',
    new.raw_user_meta_data->>'adult_confirmed',
    'false'
  ));
  v_terms := lower(coalesce(new.raw_user_meta_data->>'terms_accepted', 'false'));

  if v_eligible <> 'true' then
    raise exception 'SCOPE is for members aged 14 and above.';
  end if;

  if v_terms <> 'true' then
    raise exception 'You must accept the current SCOPE Terms and Privacy Policy before creating an account.';
  end if;

  insert into public.scope_age_verification
    (user_id, is_adult, is_eligible, method, confirmed_at)
  values
    (new.id, true, true, 'signup_declaration', now())
  on conflict (user_id) do nothing;

  insert into public.scope_terms_acceptances
    (user_id, terms_version, accepted_at)
  values
    (new.id, '2026-12-24-14plus', now())
  on conflict (user_id, terms_version) do nothing;

  return new;
end;
$$;

revoke all on function public.scope_require_adult_signup()
  from public, anon, authenticated;

commit;
