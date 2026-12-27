-- SCOPE Live Duo private AI activity briefs, global matching and Solo Live compatibility.
alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists casual_interests text,
  add column if not exists casual_bio text;

alter table public.scope_live_sessions
  alter column status set default 'pending_ai_scan';
alter table public.scope_live_sessions
  drop constraint if exists scope_live_sessions_status_check;
alter table public.scope_live_sessions
  add constraint scope_live_sessions_status_check
  check (status = any (array[
    'pending_ai_scan'::text,
    'starting'::text,
    'pending'::text,
    'scanning'::text,
    'live'::text,
    'ended'::text,
    'under_review'::text
  ]));

alter table public.scope_live_duels
  add column if not exists topic text,
  add column if not exists activity_title text,
  add column if not exists activity_description text;

alter table public.scope_live_duel_queue
  add column if not exists topic text,
  add column if not exists activity_title text,
  add column if not exists activity_description text;

-- Keep the viewer vote strictly between the two named participants.
alter table public.scope_live_duel_polls
  drop constraint if exists scope_live_duel_polls_two_options_check;
alter table public.scope_live_duel_polls
  add constraint scope_live_duel_polls_two_options_check
  check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 2);

-- The activity and topic must match, but members can be in any country.
-- The first member in the queue supplies the shared activity brief.
drop function if exists public.scope_join_live_duo_activity_queue(text,text,text,text,text);
drop function if exists public.scope_join_live_duo_activity_queue(text,text,text,text,text,text);
create function public.scope_join_live_duo_activity_queue(
  p_country text,
  p_opponent_country text default 'ANY',
  p_profession text default 'Other',
  p_custom_profession text default null,
  p_activity_type text default 'challenge',
  p_topic text default 'General knowledge',
  p_activity_title text default null,
  p_activity_description text default null
) returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_country text := upper(left(coalesce(nullif(trim(p_country),''),'OTHER'),60));
  v_profession text := left(coalesce(nullif(trim(p_profession),''),'Other'),80);
  v_custom text := left(nullif(trim(p_custom_profession),''),80);
  v_activity text := lower(coalesce(nullif(trim(p_activity_type),''),'challenge'));
  v_topic text := left(coalesce(nullif(trim(p_topic),''),'General knowledge'),100);
  v_title text := left(nullif(trim(coalesce(p_activity_title,'')),''),100);
  v_description text := left(nullif(trim(coalesce(p_activity_description,'')),''),1200);
  v_candidate public.scope_live_duel_queue%rowtype;
  v_duel_id uuid;
  v_queue_id uuid;
begin
  if v_uid is null then raise exception 'Sign in to join the Duo queue.'; end if;
  if v_activity not in ('task','question_answer','debate','challenge','poll','other','tongue_twister') then
    raise exception 'Choose a valid Duo activity.';
  end if;
  if v_country !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_country := 'OTHER'; end if;

  insert into public.scope_live_duel_queue(
    user_id,country,preferred_country,profession,custom_profession,
    activity_type,topic,activity_title,activity_description,status,updated_at
  )
  values(
    v_uid,v_country,'ANY',v_profession,v_custom,
    v_activity,v_topic,v_title,v_description,'waiting',now()
  )
  on conflict(user_id) where status='waiting'
  do update set
    country=excluded.country,
    preferred_country='ANY',
    profession=excluded.profession,
    custom_profession=excluded.custom_profession,
    activity_type=excluded.activity_type,
    topic=excluded.topic,
    activity_title=excluded.activity_title,
    activity_description=excluded.activity_description,
    updated_at=now()
  returning id into v_queue_id;

  select * into v_candidate
  from public.scope_live_duel_queue q
  where q.status='waiting'
    and q.user_id<>v_uid
    and q.activity_type=v_activity
    and coalesce(q.topic,'General knowledge')=v_topic
    and not private.scope_is_blocked_between(v_uid,q.user_id)
  order by q.created_at
  for update skip locked
  limit 1;

  if found then
    insert into public.scope_live_duels(
      host_id,guest_id,host_country,guest_country,title,status,updated_at,
      activity_type,host_profession,guest_profession,topic,activity_title,activity_description
    )
    values(
      v_candidate.user_id,v_uid,v_candidate.country,v_country,
      'Duo: '||v_activity||' · '||v_topic||' · '||v_candidate.country||' vs '||v_country,
      'invited',now(),v_activity,v_candidate.profession,v_profession,v_topic,
      coalesce(v_candidate.activity_title,v_title),
      coalesce(v_candidate.activity_description,v_description)
    )
    returning id into v_duel_id;

    update public.scope_live_duel_queue
    set status='matched',matched_duel_id=v_duel_id,updated_at=now()
    where id in(v_candidate.id,v_queue_id);

    return jsonb_build_object(
      'status','matched','duel_id',v_duel_id,
      'activity_type',v_activity,'topic',v_topic,
      'activity_title',coalesce(v_candidate.activity_title,v_title)
    );
  end if;

  return jsonb_build_object(
    'status','waiting','queue_id',v_queue_id,
    'activity_type',v_activity,'topic',v_topic,'activity_title',v_title
  );
end;
$function$;

revoke all on function public.scope_join_live_duo_activity_queue(text,text,text,text,text,text,text,text) from public,anon;
grant execute on function public.scope_join_live_duo_activity_queue(text,text,text,text,text,text,text,text) to authenticated;

-- Ensure the realtime tables used by invitations, WebRTC signalling and votes are published.
do $$
declare
  t text;
begin
  foreach t in array array['scope_live_duels','scope_live_duel_signals','scope_live_duel_polls','scope_live_duel_poll_votes'] loop
    if not exists(
      select 1 from pg_publication_tables
      where pubname='supabase_realtime' and schemaname='public' and tablename=t
    ) then
      execute format('alter publication supabase_realtime add table public.%I',t);
    end if;
  end loop;
end $$;
