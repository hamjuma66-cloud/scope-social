-- SCOPE minimum age update: members must be at least 14 years old.
-- Existing 18+ declarations remain eligible; no date of birth is collected.
begin;
alter table public.scope_age_verification rename column is_adult to is_eligible;
alter table public.scope_age_verification drop constraint if exists scope_age_verification_is_adult_check;
alter table public.scope_age_verification add constraint scope_age_verification_is_eligible_check check (is_eligible = true);
drop policy if exists scope_age_verification_insert_own on public.scope_age_verification;
create policy scope_age_verification_insert_own on public.scope_age_verification for insert to authenticated with check (user_id = auth.uid() and is_eligible = true and method = 'existing_member_self_declaration');
drop policy if exists scope_terms_acceptances_insert_own on public.scope_terms_acceptances;
create policy scope_terms_acceptances_insert_own on public.scope_terms_acceptances for insert to authenticated with check (user_id = auth.uid() and terms_version = '2026-12-24-14plus');
create or replace function public.scope_require_adult_signup()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare v_eligible text; v_terms text;
begin
 v_eligible := lower(coalesce(new.raw_user_meta_data->>'age_eligible', 'false'));
 v_terms := lower(coalesce(new.raw_user_meta_data->>'terms_accepted', 'false'));
 if v_eligible <> 'true' then raise exception 'SCOPE is for members aged 14 and above.'; end if;
 if v_terms <> 'true' then raise exception 'You must accept the current SCOPE Terms and Privacy Policy before creating an account.'; end if;
 insert into public.scope_age_verification(user_id, is_eligible, method, confirmed_at) values(new.id, true, 'signup_declaration', now()) on conflict(user_id) do nothing;
 insert into public.scope_terms_acceptances(user_id, terms_version, accepted_at) values(new.id, '2026-12-24-14plus', now()) on conflict(user_id, terms_version) do nothing;
 return new;
end;
$$;
revoke all on function public.scope_require_adult_signup() from public, anon, authenticated;
commit;
