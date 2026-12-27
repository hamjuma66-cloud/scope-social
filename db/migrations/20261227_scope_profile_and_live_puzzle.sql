alter table public.profiles
  add column if not exists casual_interests text,
  add column if not exists casual_bio text;

create table if not exists public.scope_live_puzzle_scores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'SCOPE Member',
  score integer not null default 0 check (score >= 0),
  solved_count integer not null default 0 check (solved_count >= 0),
  best_streak integer not null default 0 check (best_streak >= 0),
  leaderboard_opt_in boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.scope_live_puzzle_scores enable row level security;
revoke all on table public.scope_live_puzzle_scores from anon, authenticated;
grant select, insert, update on table public.scope_live_puzzle_scores to authenticated;
drop policy if exists "Members see opted-in puzzle leaderboard and own score" on public.scope_live_puzzle_scores;
create policy "Members see opted-in puzzle leaderboard and own score"
on public.scope_live_puzzle_scores for select to authenticated
using (leaderboard_opt_in = true or user_id = (select auth.uid()));
drop policy if exists "Members create own puzzle score" on public.scope_live_puzzle_scores;
create policy "Members create own puzzle score"
on public.scope_live_puzzle_scores for insert to authenticated
with check (user_id = (select auth.uid()));
drop policy if exists "Members update own puzzle score" on public.scope_live_puzzle_scores;
create policy "Members update own puzzle score"
on public.scope_live_puzzle_scores for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create index if not exists scope_live_puzzle_scores_leaderboard_idx
on public.scope_live_puzzle_scores (leaderboard_opt_in, score desc, updated_at asc);
