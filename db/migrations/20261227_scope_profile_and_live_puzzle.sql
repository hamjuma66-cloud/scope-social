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


-- Live Duo topic selection, worldwide matchmaking by shared activity/topic,
-- and realtime audience winner polls.
alter table public.scope_live_duels add column if not exists topic text;
alter table public.scope_live_duel_queue add column if not exists topic text;

drop function if exists public.scope_join_live_duo_activity_queue(text,text,text,text,text);
create function public.scope_join_live_duo_activity_queue(
  p_country text,
  p_opponent_country text default 'ANY',
  p_profession text default 'Other',
  p_custom_profession text default null,
  p_activity_type text default 'challenge',
  p_topic text default 'General knowledge'
) returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog','public'
as $function$
declare
 v_uid uuid:=auth.uid();
 v_country text:=upper(left(coalesce(nullif(trim(p_country),''),'OTHER'),60));
 v_preferred text:=upper(left(coalesce(nullif(trim(p_opponent_country),''),'ANY'),60));
 v_profession text:=left(coalesce(nullif(trim(p_profession),''),'Other'),80);
 v_custom text:=left(nullif(trim(p_custom_profession),''),80);
 v_activity text:=lower(coalesce(nullif(trim(p_activity_type),''),'challenge'));
 v_topic text:=left(coalesce(nullif(trim(p_topic),''),'General knowledge'),100);
 v_candidate public.scope_live_duel_queue%rowtype;
 v_duel_id uuid;
 v_queue_id uuid;
begin
 if v_uid is null then raise exception 'Sign in to join the Duo queue.';end if;
 if v_activity not in('task','question_answer','debate','challenge','poll','other','tongue_twister') then raise exception 'Choose a valid Duo activity.';end if;
 if v_country !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_country:='OTHER';end if;
 if v_preferred<>'ANY' and v_preferred !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_preferred:='ANY';end if;
 insert into public.scope_live_duel_queue(user_id,country,preferred_country,profession,custom_profession,activity_type,topic,status,updated_at)
 values(v_uid,v_country,v_preferred,v_profession,v_custom,v_activity,v_topic,'waiting',now())
 on conflict(user_id) where status='waiting'
 do update set country=excluded.country,preferred_country=excluded.preferred_country,profession=excluded.profession,custom_profession=excluded.custom_profession,activity_type=excluded.activity_type,topic=excluded.topic,updated_at=now()
 returning id into v_queue_id;
 select * into v_candidate
 from public.scope_live_duel_queue q
 where q.status='waiting' and q.user_id<>v_uid and q.activity_type=v_activity
 and coalesce(q.topic,'General knowledge')=v_topic
 and not private.scope_is_blocked_between(v_uid,q.user_id)
 and(v_preferred='ANY' or q.country=v_preferred)
 and(q.preferred_country='ANY' or q.preferred_country=v_country)
 and((lower(q.profession)='other' and lower(v_profession)='other' and lower(coalesce(q.custom_profession,''))=lower(coalesce(v_custom,'')))
   or(lower(q.profession)=lower(v_profession) and lower(v_profession)<>'other')
   or lower(v_profession) in('any','student') or lower(q.profession) in('any','student'))
 order by q.created_at for update skip locked limit 1;
 if found then
  insert into public.scope_live_duels(host_id,guest_id,host_country,guest_country,title,status,updated_at,activity_type,host_profession,guest_profession,topic)
  values(v_candidate.user_id,v_uid,v_candidate.country,v_country,'Duo: '||v_activity||' · '||v_topic||' · '||v_candidate.country||' vs '||v_country,'invited',now(),v_activity,v_candidate.profession,v_profession,v_topic)
  returning id into v_duel_id;
  update public.scope_live_duel_queue set status='matched',matched_duel_id=v_duel_id,updated_at=now() where id in(v_candidate.id,v_queue_id);
  return jsonb_build_object('status','matched','duel_id',v_duel_id,'activity_type',v_activity,'topic',v_topic);
 end if;
 return jsonb_build_object('status','waiting','queue_id',v_queue_id,'activity_type',v_activity,'topic',v_topic);
end;
$function$;
revoke all on function public.scope_join_live_duo_activity_queue(text,text,text,text,text,text) from public,anon;
grant execute on function public.scope_join_live_duo_activity_queue(text,text,text,text,text,text) to authenticated;

do $$
begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='scope_live_duel_polls') then
  alter publication supabase_realtime add table public.scope_live_duel_polls;
 end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='scope_live_duel_poll_votes') then
  alter publication supabase_realtime add table public.scope_live_duel_poll_votes;
 end if;
end $$;


-- Public Live Duo challenges support tongue-twister competitions and carry the
-- selected topic into the resulting two-person session.
do $$
declare
 v text;
begin
 select pg_get_functiondef('public.scope_publish_public_live_challenge(text,text,text,text,text,text)'::regprocedure) into v;
 v:=replace(v, $old$if v_activity not in ('task','question_answer','debate','challenge') then$old$, $new$if v_activity not in ('task','question_answer','debate','challenge','tongue_twister') then$new$);
 if position('tongue_twister' in v)=0 then raise exception 'Could not extend public challenge activity types'; end if;
 execute v;
 select pg_get_functiondef('public.scope_join_public_live_challenge(uuid,text,text)'::regprocedure) into v;
 v:=replace(v, $old$activity_type,host_profession,guest_profession
  )$old$, $new$activity_type,host_profession,guest_profession,topic
  )$new$);
 v:=replace(v, $old$v_challenge.profession,v_profession
  )$old$, $new$v_challenge.profession,v_profession,v_challenge.topic
  )$new$);
 if position('guest_profession,topic' in v)=0 then raise exception 'Could not attach topic to public Duo session'; end if;
 execute v;
end $$;


-- Enforce the currently used moderation lifecycle for Solo, Audio and Duo Live.
alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text;
alter table public.scope_live_sessions
  drop constraint if exists scope_live_sessions_status_check;
alter table public.scope_live_sessions
  add constraint scope_live_sessions_status_check
  check (status = any (array['pending_ai_scan'::text,'live'::text,'ended'::text,'under_review'::text]));

-- Viewer winner polls must contain exactly the two named Duo participants.
alter table public.scope_live_duel_polls
  drop constraint if exists scope_live_duel_polls_two_options_check;
alter table public.scope_live_duel_polls
  add constraint scope_live_duel_polls_two_options_check
  check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 2);

-- Match globally by selected activity and topic; country and profession do not
-- block a pair. Blocked-member protections and authenticated queue ownership remain.
create or replace function public.scope_join_live_duo_activity_queue(
  p_country text,
  p_opponent_country text default 'ANY',
  p_profession text default 'Other',
  p_custom_profession text default null,
  p_activity_type text default 'challenge',
  p_topic text default 'General knowledge'
) returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
 v_uid uuid:=auth.uid();
 v_country text:=upper(left(coalesce(nullif(trim(p_country),''),'OTHER'),60));
 v_profession text:=left(coalesce(nullif(trim(p_profession),''),'Other'),80);
 v_custom text:=left(nullif(trim(p_custom_profession),''),80);
 v_activity text:=lower(coalesce(nullif(trim(p_activity_type),''),'challenge'));
 v_topic text:=left(coalesce(nullif(trim(p_topic),''),'General knowledge'),100);
 v_candidate public.scope_live_duel_queue%rowtype;
 v_duel_id uuid;
 v_queue_id uuid;
begin
 if v_uid is null then raise exception 'Sign in to join the Duo queue.';end if;
 if v_activity not in('task','question_answer','debate','challenge','poll','other','tongue_twister') then raise exception 'Choose a valid Duo activity.';end if;
 if v_country !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_country:='OTHER';end if;
 insert into public.scope_live_duel_queue(user_id,country,preferred_country,profession,custom_profession,activity_type,topic,status,updated_at)
 values(v_uid,v_country,'ANY',v_profession,v_custom,v_activity,v_topic,'waiting',now())
 on conflict(user_id) where status='waiting'
 do update set country=excluded.country,preferred_country='ANY',profession=excluded.profession,custom_profession=excluded.custom_profession,activity_type=excluded.activity_type,topic=excluded.topic,updated_at=now()
 returning id into v_queue_id;
 select * into v_candidate
 from public.scope_live_duel_queue q
 where q.status='waiting' and q.user_id<>v_uid and q.activity_type=v_activity
 and coalesce(q.topic,'General knowledge')=v_topic
 and not private.scope_is_blocked_between(v_uid,q.user_id)
 order by q.created_at for update skip locked limit 1;
 if found then
  insert into public.scope_live_duels(host_id,guest_id,host_country,guest_country,title,status,updated_at,activity_type,host_profession,guest_profession,topic)
  values(v_candidate.user_id,v_uid,v_candidate.country,v_country,'Duo: '||v_activity||' · '||v_topic||' · '||v_candidate.country||' vs '||v_country,'invited',now(),v_activity,v_candidate.profession,v_profession,v_topic)
  returning id into v_duel_id;
  update public.scope_live_duel_queue set status='matched',matched_duel_id=v_duel_id,updated_at=now() where id in(v_candidate.id,v_queue_id);
  return jsonb_build_object('status','matched','duel_id',v_duel_id,'activity_type',v_activity,'topic',v_topic);
 end if;
 return jsonb_build_object('status','waiting','queue_id',v_queue_id,'activity_type',v_activity,'topic',v_topic);
end;
$function$;
revoke all on function public.scope_join_live_duo_activity_queue(text,text,text,text,text,text) from public,anon;
grant execute on function public.scope_join_live_duo_activity_queue(text,text,text,text,text,text) to authenticated;


-- Mandatory member first/second names, and the status used while AI screens a Live.
alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text;
alter table public.scope_live_sessions
  drop constraint if exists scope_live_sessions_status_check;
alter table public.scope_live_sessions
  add constraint scope_live_sessions_status_check
  check (status = any (array['pending_ai_scan'::text,'live'::text,'ended'::text,'under_review'::text]));

-- A viewer winner poll is always exactly the two Duo participants.
alter table public.scope_live_duel_polls
  drop constraint if exists scope_live_duel_polls_two_options_check;
alter table public.scope_live_duel_polls
  add constraint scope_live_duel_polls_two_options_check
  check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 2);

-- Global matchmaking: the selected activity and topic must match, but country
-- and profession are not barriers. The existing block check remains in force.
create or replace function public.scope_join_live_duo_activity_queue(
  p_country text,
  p_opponent_country text default 'ANY',
  p_profession text default 'Other',
  p_custom_profession text default null,
  p_activity_type text default 'challenge',
  p_topic text default 'General knowledge'
) returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
 v_uid uuid:=auth.uid();
 v_country text:=upper(left(coalesce(nullif(trim(p_country),''),'OTHER'),60));
 v_profession text:=left(coalesce(nullif(trim(p_profession),''),'Other'),80);
 v_custom text:=left(nullif(trim(p_custom_profession),''),80);
 v_activity text:=lower(coalesce(nullif(trim(p_activity_type),''),'challenge'));
 v_topic text:=left(coalesce(nullif(trim(p_topic),''),'General knowledge'),100);
 v_candidate public.scope_live_duel_queue%rowtype;
 v_duel_id uuid;
 v_queue_id uuid;
begin
 if v_uid is null then raise exception 'Sign in to join the Duo queue.';end if;
 if v_activity not in('task','question_answer','debate','challenge','poll','other','tongue_twister') then raise exception 'Choose a valid Duo activity.';end if;
 if v_country !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_country:='OTHER';end if;
 insert into public.scope_live_duel_queue(user_id,country,preferred_country,profession,custom_profession,activity_type,topic,status,updated_at)
 values(v_uid,v_country,'ANY',v_profession,v_custom,v_activity,v_topic,'waiting',now())
 on conflict(user_id) where status='waiting'
 do update set country=excluded.country,preferred_country='ANY',profession=excluded.profession,custom_profession=excluded.custom_profession,activity_type=excluded.activity_type,topic=excluded.topic,updated_at=now()
 returning id into v_queue_id;
 select * into v_candidate
 from public.scope_live_duel_queue q
 where q.status='waiting' and q.user_id<>v_uid and q.activity_type=v_activity
 and coalesce(q.topic,'General knowledge')=v_topic
 and not private.scope_is_blocked_between(v_uid,q.user_id)
 order by q.created_at for update skip locked limit 1;
 if found then
  insert into public.scope_live_duels(host_id,guest_id,host_country,guest_country,title,status,updated_at,activity_type,host_profession,guest_profession,topic)
  values(v_candidate.user_id,v_uid,v_candidate.country,v_country,'Duo: '||v_activity||' · '||v_topic||' · '||v_candidate.country||' vs '||v_country,'invited',now(),v_activity,v_candidate.profession,v_profession,v_topic)
  returning id into v_duel_id;
  update public.scope_live_duel_queue set status='matched',matched_duel_id=v_duel_id,updated_at=now() where id in(v_candidate.id,v_queue_id);
  return jsonb_build_object('status','matched','duel_id',v_duel_id,'activity_type',v_activity,'topic',v_topic);
 end if;
 return jsonb_build_object('status','waiting','queue_id',v_queue_id,'activity_type',v_activity,'topic',v_topic);
end;
$function$;
revoke all on function public.scope_join_live_duo_activity_queue(text,text,text,text,text,text) from public,anon;
grant execute on function public.scope_join_live_duo_activity_queue(text,text,text,text,text,text) to authenticated;


-- Only viewers may vote; Duo participants cannot vote in their own contest.
drop policy if exists scope_live_duel_poll_votes_cast_own on public.scope_live_duel_poll_votes;
create policy scope_live_duel_poll_votes_cast_own
on public.scope_live_duel_poll_votes for insert to authenticated
with check (
  auth.uid() = voter_id
  and option_index in (0,1)
  and exists (
    select 1
    from public.scope_live_duel_polls p
    join public.scope_live_duels d on d.id = p.duel_id
    where p.id = scope_live_duel_poll_votes.poll_id
      and p.is_active = true
      and p.allow_viewer_votes = true
      and d.status = 'live'
      and auth.uid() <> d.host_id
      and auth.uid() <> d.guest_id
  )
);
drop policy if exists scope_live_duel_poll_votes_change_own on public.scope_live_duel_poll_votes;
revoke update on public.scope_live_duel_poll_votes from authenticated;
