alter table public.profiles
  add column if not exists birth_date date,
  add column if not exists birth_date_visibility text not null default 'private';

alter table public.profiles
  drop constraint if exists profiles_birth_date_visibility_check;

alter table public.profiles
  add constraint profiles_birth_date_visibility_check
  check (birth_date_visibility in ('private', 'public'));

comment on column public.profiles.birth_date is
  'Optional member date of birth. Display is controlled by birth_date_visibility.';

comment on column public.profiles.birth_date_visibility is
  'Controls whether the member date of birth is shown on their public SCOPE profile; defaults to private.';
