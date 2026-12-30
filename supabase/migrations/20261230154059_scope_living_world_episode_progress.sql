create table if not exists public.scope_living_world_episode_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  world_slug text not null default 'the-lost-city' check (world_slug = 'the-lost-city'),
  episode_number integer not null check (episode_number between 1 and 20),
  team_id text,
  completed_at timestamptz not null default now(),
  constraint scope_living_world_episode_progress_user_world_episode_key
    unique (user_id, world_slug, episode_number)
);

alter table public.scope_living_world_episode_progress enable row level security;

drop policy if exists "Members read their own Living Worlds progress"
  on public.scope_living_world_episode_progress;
create policy "Members read their own Living Worlds progress"
  on public.scope_living_world_episode_progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.scope_living_world_episode_progress to authenticated;
