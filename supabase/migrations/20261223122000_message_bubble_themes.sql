alter table public.profiles
  add column if not exists message_bubble_theme text not null default 'classic';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'scope_profiles_message_bubble_theme_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint scope_profiles_message_bubble_theme_check
      check (message_bubble_theme in ('classic', 'ocean', 'forest', 'rose', 'lavender'));
  end if;
end;
$$;
