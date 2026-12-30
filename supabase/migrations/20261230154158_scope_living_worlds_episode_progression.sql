create table if not exists public.scope_living_world_catalog (
  world_id text primary key,
  title text not null,
  tagline text not null default '',
  description text not null default '',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.scope_living_world_episodes (
  episode_id text primary key,
  world_id text not null references public.scope_living_world_catalog(world_id) on delete cascade,
  episode_number integer not null check (episode_number > 0),
  title text not null,
  summary text not null default '',
  status text not null default 'locked' check (status in ('draft','published','locked')),
  created_at timestamptz not null default now(),
  unique (world_id, episode_number)
);

create table if not exists public.scope_living_world_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  world_id text not null references public.scope_living_world_catalog(world_id) on delete cascade,
  highest_unlocked_episode integer not null default 1 check (highest_unlocked_episode > 0),
  completed_episode_numbers integer[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, world_id)
);

create table if not exists public.scope_living_world_runs (
  run_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  world_id text not null references public.scope_living_world_catalog(world_id) on delete cascade,
  episode_number integer not null check (episode_number > 0),
  role_id text not null check (role_id in ('explorer','detective','actor','strategist','creator')),
  team_id text,
  status text not null default 'active' check (status in ('active','completed','abandoned')),
  step_index integer not null default 0 check (step_index >= 0),
  story_state jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists scope_living_world_runs_user_active_idx
  on public.scope_living_world_runs (user_id, world_id, status, updated_at desc);

alter table public.scope_living_world_catalog enable row level security;
alter table public.scope_living_world_episodes enable row level security;
alter table public.scope_living_world_progress enable row level security;
alter table public.scope_living_world_runs enable row level security;

drop policy if exists "Published living worlds are readable" on public.scope_living_world_catalog;
create policy "Published living worlds are readable"
  on public.scope_living_world_catalog for select to anon, authenticated
  using (status = 'published');

drop policy if exists "Published living world episodes are readable" on public.scope_living_world_episodes;
create policy "Published living world episodes are readable"
  on public.scope_living_world_episodes for select to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1 from public.scope_living_world_catalog w
      where w.world_id = scope_living_world_episodes.world_id
        and w.status = 'published'
    )
  );

drop policy if exists "Members read their own living world progress" on public.scope_living_world_progress;
create policy "Members read their own living world progress"
  on public.scope_living_world_progress for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Members read their own living world runs" on public.scope_living_world_runs;
create policy "Members read their own living world runs"
  on public.scope_living_world_runs for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.scope_living_world_catalog from anon, authenticated;
revoke all on public.scope_living_world_episodes from anon, authenticated;
revoke all on public.scope_living_world_progress from anon, authenticated;
revoke all on public.scope_living_world_runs from anon, authenticated;

grant select on public.scope_living_world_catalog to anon, authenticated;
grant select on public.scope_living_world_episodes to anon, authenticated;
grant select on public.scope_living_world_progress to authenticated;
grant select on public.scope_living_world_runs to authenticated;

insert into public.scope_living_world_catalog (world_id, title, tagline, description, status)
values (
  'the-lost-city',
  'The Lost City',
  'The Door Beneath the Lake',
  'A shared cinematic expedition into a vanished city, where every player has a character role and choices shape the story.',
  'published'
)
on conflict (world_id) do update set
  title = excluded.title,
  tagline = excluded.tagline,
  description = excluded.description,
  status = excluded.status;

insert into public.scope_living_world_episodes
  (episode_id, world_id, episode_number, title, summary, status)
values (
  'lost-city-episode-01',
  'the-lost-city',
  1,
  'The Door Beneath the Lake',
  'Discover the submerged doorway, investigate the five symbols and decide how the expedition will enter the vanished city.',
  'published'
)
on conflict (episode_id) do update set
  title = excluded.title,
  summary = excluded.summary,
  status = excluded.status;
