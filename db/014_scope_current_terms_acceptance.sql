-- Require explicit acceptance of the current Terms before account creation/UGC.
create table if not exists public.scope_terms_acceptances(user_id uuid not null references auth.users(id) on delete cascade,terms_version text not null,accepted_at timestamptz not null default now(),primary key(user_id,terms_version));
alter table public.scope_terms_acceptances enable row level security;
drop policy if exists scope_terms_acceptances_read_own on public.scope_terms_acceptances;
create policy scope_terms_acceptances_read_own on public.scope_terms_acceptances for select to authenticated using(user_id=auth.uid());
drop policy if exists scope_terms_acceptances_insert_own on public.scope_terms_acceptances;
create policy scope_terms_acceptances_insert_own on public.scope_terms_acceptances for insert to authenticated with check(user_id=auth.uid() and terms_version='2026-12-24');
grant select,insert on public.scope_terms_acceptances to authenticated;
create or replace function public.scope_require_adult_signup()
returns trigger language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare v_adult text;v_terms text;
begin
 v_adult:=lower(coalesce(new.raw_user_meta_data->>'adult_confirmed','false'));v_terms:=lower(coalesce(new.raw_user_meta_data->>'terms_accepted','false'));
 if v_adult<>'true' then raise exception 'SCOPE is restricted to adults aged 18 and above.';end if;
 if v_terms<>'true' then raise exception 'You must accept the current SCOPE Terms and Privacy Policy before creating an account.';end if;
 insert into public.scope_age_verification(user_id,is_adult,method,confirmed_at)values(new.id,true,'signup_declaration',now())on conflict(user_id)do nothing;
 insert into public.scope_terms_acceptances(user_id,terms_version,accepted_at)values(new.id,'2026-12-24',now())on conflict(user_id,terms_version)do nothing;
 return new;
end;$$;
revoke all on function public.scope_require_adult_signup() from public,anon,authenticated;
