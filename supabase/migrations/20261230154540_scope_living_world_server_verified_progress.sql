drop policy if exists "Members record their own Living Worlds progress"
  on public.scope_living_world_episode_progress;
revoke insert, update, delete on public.scope_living_world_episode_progress from anon, authenticated;
grant select on public.scope_living_world_episode_progress to authenticated;

alter table public.scope_living_world_episode_progress
  drop constraint if exists scope_living_world_episode_progress_world_slug_check;
alter table public.scope_living_world_episode_progress
  add constraint scope_living_world_episode_progress_world_slug_check
  check (world_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
