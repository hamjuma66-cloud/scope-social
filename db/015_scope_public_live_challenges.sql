-- Public SCOPE Live challenges with safe, authenticated join flows.
create table if not exists public.scope_public_live_challenges (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  description text not null check (char_length(description) between 1 and 700),
  topic text not null default 'General' check (char_length(topic) between 1 and 60),
  activity_type text not null check (activity_type in ('task','question_answer','debate','challenge')),
  country text not null default 'KE',
  profession text not null default 'Other',
  status text not null default 'open' check (status in ('open','matched','closed')),
  duel_id uuid references public.scope_live_duels(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists scope_public_live_challenges_open_idx
  on public.scope_public_live_challenges(status, created_at desc);

create index if not exists scope_public_live_challenges_host_idx
  on public.scope_public_live_challenges(host_id, created_at desc);

alter table public.scope_public_live_challenges enable row level security;

drop policy if exists scope_public_live_challenges_read_open on public.scope_public_live_challenges;
create policy scope_public_live_challenges_read_open
  on public.scope_public_live_challenges
  for select to authenticated
  using (
    status = 'open'
    and (host_id = (select auth.uid()) or not private.scope_is_blocked_between((select auth.uid()), host_id))
  );

revoke all on public.scope_public_live_challenges from anon, authenticated;
grant select on public.scope_public_live_challenges to authenticated;

create or replace function public.scope_publish_public_live_challenge(
  p_title text,
  p_description text,
  p_activity_type text,
  p_country text default 'KE',
  p_profession text default 'Other',
  p_topic text default 'General'
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_uid uuid := auth.uid();
  v_title text := left(trim(coalesce(p_title,'')),100);
  v_description text := left(trim(coalesce(p_description,'')),700);
  v_activity text := lower(trim(coalesce(p_activity_type,'')));
  v_country text := upper(left(trim(coalesce(p_country,'KE')),60));
  v_profession text := left(trim(coalesce(p_profession,'Other')),80);
  v_topic text := left(trim(coalesce(p_topic,'General')),60);
  v_id uuid;
  v_text text;
begin
  if v_uid is null then raise exception 'Sign in to post a public Live challenge.'; end if;
  if char_length(v_title) < 3 or char_length(v_description) < 1 then
    raise exception 'Add a clear title and challenge description.';
  end if;
  if v_activity not in ('task','question_answer','debate','challenge') then
    raise exception 'Choose a supported Live activity.';
  end if;

  v_text := v_title || ' ' || v_description || ' ' || v_topic;
  if v_text ~* '(porn|pornograph|explicit sexual|nude|nudity|sexual act|sexually explicit|rape|incest|child sexual|csam|grooming|slur|racial superiority|ethnic superiority|tribal superiority|kill them|threaten to kill|bomb threat)' then
    raise exception 'This challenge is not allowed on SCOPE. Explicit, exploitative, hateful or threatening content is prohibited.';
  end if;
  if v_activity = 'debate' and v_text ~* '(religion|religious|christian|muslim|islam|hindu|judaism|church|mosque|temple|bible|quran|tribe|tribal|ethnic|ethnicity|race|racist|politic|political|election|political party|war|sectarian)' then
    raise exception 'SCOPE debates must avoid religion, tribal or ethnic identity, race, and divisive political topics. Choose a respectful educational or skills-based topic.';
  end if;

  insert into public.scope_public_live_challenges(host_id,title,description,topic,activity_type,country,profession)
  values(v_uid,v_title,v_description,v_topic,v_activity,v_country,v_profession)
  returning id into v_id;

  return jsonb_build_object('status','open','challenge_id',v_id,'activity_type',v_activity);
end;
$$;

create or replace function public.scope_join_public_live_challenge(
  p_challenge_id uuid,
  p_country text default 'KE',
  p_profession text default 'Other'
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_uid uuid := auth.uid();
  v_challenge public.scope_public_live_challenges%rowtype;
  v_duel_id uuid;
  v_country text := upper(left(trim(coalesce(p_country,'KE')),60));
  v_profession text := left(trim(coalesce(p_profession,'Other')),80);
begin
  if v_uid is null then raise exception 'Sign in to join a public Live challenge.'; end if;

  select * into v_challenge
  from public.scope_public_live_challenges
  where id = p_challenge_id and status = 'open'
  for update;

  if not found then raise exception 'This public challenge is no longer available.'; end if;
  if v_challenge.host_id = v_uid then raise exception 'You cannot join your own challenge.'; end if;
  if private.scope_is_blocked_between(v_uid,v_challenge.host_id) then
    raise exception 'This challenge is not available to your account.';
  end if;

  insert into public.scope_live_duels(
    host_id,guest_id,host_country,guest_country,title,status,updated_at,
    activity_type,host_profession,guest_profession
  )
  values(
    v_challenge.host_id,v_uid,v_challenge.country,v_country,
    v_challenge.title,'accepted',now(),v_challenge.activity_type,
    v_challenge.profession,v_profession
  )
  returning id into v_duel_id;

  update public.scope_public_live_challenges
  set status='matched',duel_id=v_duel_id,updated_at=now()
  where id=p_challenge_id and status='open';

  if not found then
    update public.scope_live_duels set status='cancelled',updated_at=now() where id=v_duel_id;
    raise exception 'Another member joined this challenge first.';
  end if;

  return jsonb_build_object('status','matched','duel_id',v_duel_id,'activity_type',v_challenge.activity_type,'host_id',v_challenge.host_id);
end;
$$;

revoke all on function public.scope_publish_public_live_challenge(text,text,text,text,text,text) from public, anon;
revoke all on function public.scope_join_public_live_challenge(uuid,text,text) from public, anon;
grant execute on function public.scope_publish_public_live_challenge(text,text,text,text,text,text) to authenticated;
grant execute on function public.scope_join_public_live_challenge(uuid,text,text) to authenticated;
