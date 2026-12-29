alter table public.scope_age_verification
  add column if not exists age_years smallint;

alter table public.scope_age_verification
  add constraint scope_age_verification_age_years_check
  check (age_years is null or age_years between 14 and 120);