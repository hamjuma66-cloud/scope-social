-- Per-member, cross-device no-repeat history for SCOPE Live Puzzle Arena.
create table if not exists public.scope_live_puzzle_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  puzzle_id text not null,
  question_text text not null,
  puzzle_category text not null,
  seen_at timestamptz not null default now(),
  primary key (user_id, puzzle_id)
);

create index if not exists scope_live_puzzle_history_user_seen_idx
  on public.scope_live_puzzle_history (user_id, seen_at desc);

alter table public.scope_live_puzzle_history enable row level security;

drop policy if exists "Members can read their own puzzle history" on public.scope_live_puzzle_history;
create policy "Members can read their own puzzle history"
  on public.scope_live_puzzle_history
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Members can record their own seen puzzles" on public.scope_live_puzzle_history;
create policy "Members can record their own seen puzzles"
  on public.scope_live_puzzle_history
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

grant select, insert on public.scope_live_puzzle_history to authenticated;

create or replace function public.scope_get_seen_puzzle_ids()
returns text[]
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(array_agg(puzzle_id), array[]::text[])
  from public.scope_live_puzzle_history
  where user_id = (select auth.uid());
$$;

create or replace function public.scope_mark_puzzle_seen(
  p_puzzle_id text,
  p_question text,
  p_category text
)
returns boolean
language plpgsql
volatile
security invoker
set search_path = public
as $$
declare
  inserted_count integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  if coalesce(length(trim(p_puzzle_id)), 0) = 0
     or coalesce(length(trim(p_question)), 0) = 0
     or coalesce(length(trim(p_category)), 0) = 0 then
    raise exception 'Puzzle id, question and category are required';
  end if;

  insert into public.scope_live_puzzle_history (user_id, puzzle_id, question_text, puzzle_category)
  values ((select auth.uid()), p_puzzle_id, left(p_question, 1000), left(p_category, 60))
  on conflict (user_id, puzzle_id) do nothing;

  get diagnostics inserted_count = row_count;
  return inserted_count = 1;
end;
$$;

grant execute on function public.scope_get_seen_puzzle_ids() to authenticated;
grant execute on function public.scope_mark_puzzle_seen(text, text, text) to authenticated;
