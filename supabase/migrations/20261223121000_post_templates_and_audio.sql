alter table public.posts
  add column if not exists post_template text not null default 'classic',
  add column if not exists audio_url text,
  add column if not exists audio_title text,
  add column if not exists audio_artist text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'scope_posts_post_template_check'
      and conrelid = 'public.posts'::regclass
  ) then
    alter table public.posts
      add constraint scope_posts_post_template_check
      check (post_template in ('classic', 'rose', 'lavender', 'sky', 'mint', 'peach'));
  end if;
end;
$$;
