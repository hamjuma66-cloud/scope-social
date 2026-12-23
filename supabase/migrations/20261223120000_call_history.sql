create table if not exists public.scope_call_history (
  id uuid primary key default gen_random_uuid(),
  caller_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  call_type text not null check (call_type in ('voice', 'video', 'community')),
  status text not null default 'ringing'
    check (status in ('ringing', 'answered', 'missed', 'declined', 'ended', 'failed')),
  started_at timestamptz not null default now(),
  answered_at timestamptz,
  ended_at timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  check (caller_id <> recipient_id)
);

create index if not exists scope_call_history_caller_idx
  on public.scope_call_history (caller_id, started_at desc);
create index if not exists scope_call_history_recipient_idx
  on public.scope_call_history (recipient_id, started_at desc);

alter table public.scope_call_history enable row level security;

create policy scope_call_history_participants_read
  on public.scope_call_history for select to authenticated
  using (caller_id = (select auth.uid()) or recipient_id = (select auth.uid()));

create policy scope_call_history_caller_create
  on public.scope_call_history for insert to authenticated
  with check (caller_id = (select auth.uid()));

create policy scope_call_history_participants_update
  on public.scope_call_history for update to authenticated
  using (caller_id = (select auth.uid()) or recipient_id = (select auth.uid()))
  with check (caller_id = (select auth.uid()) or recipient_id = (select auth.uid()));

grant select, insert on public.scope_call_history to authenticated;
grant update (status, answered_at, ended_at, duration_seconds)
  on public.scope_call_history to authenticated;
