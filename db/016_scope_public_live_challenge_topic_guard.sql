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

revoke all on function public.scope_publish_public_live_challenge(text,text,text,text,text,text) from public, anon;
grant execute on function public.scope_publish_public_live_challenge(text,text,text,text,text,text) to authenticated;
