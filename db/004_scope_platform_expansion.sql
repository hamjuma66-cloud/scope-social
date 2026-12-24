-- SCOPE platform expansion migration (applied to Supabase project djhatdgbqfxtzwposail).
-- Adds Duo activities and polls, professional connections, private Owner feedback,
-- official-page pinning, persistent live records, blog support and report review.
alter table public.scope_pages add column if not exists pinned_post_id uuid references public.posts(id) on delete set null, add column if not exists is_official boolean not null default false;
update public.scope_pages set is_official=true where owner_id in(select user_id from public.scope_platform_admins where role='owner') and lower(coalesce(name,page_name,''))='scope';
alter table public.posts add column if not exists moderation_status text not null default 'visible' check(moderation_status in('visible','under_review','removed')), add column if not exists moderation_report_count integer not null default 0;
alter table public.profiles add column if not exists is_temporarily_hidden boolean not null default false;
alter table public.scope_live_duel_queue add column if not exists profession text not null default 'Other', add column if not exists custom_profession text, add column if not exists activity_type text not null default 'challenge' check(activity_type in('task','question_answer','debate','challenge','poll','other'));
alter table public.scope_live_duels add column if not exists activity_type text not null default 'challenge', add column if not exists host_profession text, add column if not exists guest_profession text, add column if not exists viewer_poll_enabled boolean not null default false;

create table if not exists public.scope_professional_connections(id uuid primary key default gen_random_uuid(),requester_id uuid not null references auth.users(id) on delete cascade,recipient_id uuid not null references auth.users(id) on delete cascade,status text not null default 'pending' check(status in('pending','accepted','declined','withdrawn')),message text,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),constraint scope_professional_connections_not_self check(requester_id<>recipient_id),constraint scope_professional_connections_pair_unique unique(requester_id,recipient_id));
alter table public.scope_professional_connections enable row level security;
drop policy if exists scope_professional_connections_read_participants on public.scope_professional_connections;
create policy scope_professional_connections_read_participants on public.scope_professional_connections for select to authenticated using(auth.uid()=requester_id or auth.uid()=recipient_id);
drop policy if exists scope_professional_connections_create_requester on public.scope_professional_connections;
create policy scope_professional_connections_create_requester on public.scope_professional_connections for insert to authenticated with check(auth.uid()=requester_id and requester_id<>recipient_id);
drop policy if exists scope_professional_connections_update_recipient_or_requester on public.scope_professional_connections;
create policy scope_professional_connections_update_recipient_or_requester on public.scope_professional_connections for update to authenticated using(auth.uid()=requester_id or auth.uid()=recipient_id) with check(auth.uid()=requester_id or auth.uid()=recipient_id);

create table if not exists public.scope_owner_feedback(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,feedback_type text not null check(feedback_type in('review','suggestion','request')),subject text not null,message text not null,status text not null default 'new' check(status in('new','reviewing','answered','closed')),owner_note text,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
alter table public.scope_owner_feedback enable row level security;
drop policy if exists scope_owner_feedback_submit_own on public.scope_owner_feedback;
create policy scope_owner_feedback_submit_own on public.scope_owner_feedback for insert to authenticated with check(auth.uid()=user_id);
drop policy if exists scope_owner_feedback_read_own_or_owner on public.scope_owner_feedback;
create policy scope_owner_feedback_read_own_or_owner on public.scope_owner_feedback for select to authenticated using(auth.uid()=user_id or public.scope_is_owner());
drop policy if exists scope_owner_feedback_owner_update on public.scope_owner_feedback;
create policy scope_owner_feedback_owner_update on public.scope_owner_feedback for update to authenticated using(public.scope_is_owner()) with check(public.scope_is_owner());

create table if not exists public.scope_live_duel_polls(id uuid primary key default gen_random_uuid(),duel_id uuid not null references public.scope_live_duels(id) on delete cascade,created_by uuid not null references auth.users(id) on delete cascade,question text not null,options jsonb not null,allow_viewer_votes boolean not null default true,is_active boolean not null default true,created_at timestamptz not null default now(),constraint scope_live_duel_polls_options_array check(jsonb_typeof(options)='array' and jsonb_array_length(options) between 2 and 6));
alter table public.scope_live_duel_polls enable row level security;
drop policy if exists scope_live_duel_polls_read_live on public.scope_live_duel_polls;
create policy scope_live_duel_polls_read_live on public.scope_live_duel_polls for select to authenticated using(exists(select 1 from public.scope_live_duels d where d.id=duel_id and d.status in('accepted','live','ended')));
drop policy if exists scope_live_duel_polls_create_participant on public.scope_live_duel_polls;
create policy scope_live_duel_polls_create_participant on public.scope_live_duel_polls for insert to authenticated with check(auth.uid()=created_by and exists(select 1 from public.scope_live_duels d where d.id=duel_id and auth.uid() in(d.host_id,d.guest_id) and d.status in('accepted','live')));
drop policy if exists scope_live_duel_polls_update_creator on public.scope_live_duel_polls;
create policy scope_live_duel_polls_update_creator on public.scope_live_duel_polls for update to authenticated using(auth.uid()=created_by) with check(auth.uid()=created_by);

create table if not exists public.scope_live_duel_poll_votes(id uuid primary key default gen_random_uuid(),poll_id uuid not null references public.scope_live_duel_polls(id) on delete cascade,voter_id uuid not null references auth.users(id) on delete cascade,option_index integer not null check(option_index between 0 and 5),created_at timestamptz not null default now(),unique(poll_id,voter_id));
alter table public.scope_live_duel_poll_votes enable row level security;
drop policy if exists scope_live_duel_poll_votes_read on public.scope_live_duel_poll_votes;
create policy scope_live_duel_poll_votes_read on public.scope_live_duel_poll_votes for select to authenticated using(exists(select 1 from public.scope_live_duel_polls p where p.id=poll_id and p.is_active));
drop policy if exists scope_live_duel_poll_votes_cast_own on public.scope_live_duel_poll_votes;
create policy scope_live_duel_poll_votes_cast_own on public.scope_live_duel_poll_votes for insert to authenticated with check(auth.uid()=voter_id and exists(select 1 from public.scope_live_duel_polls p join public.scope_live_duels d on d.id=p.duel_id where p.id=poll_id and p.is_active and p.allow_viewer_votes and d.status='live'));
drop policy if exists scope_live_duel_poll_votes_change_own on public.scope_live_duel_poll_votes;
create policy scope_live_duel_poll_votes_change_own on public.scope_live_duel_poll_votes for update to authenticated using(auth.uid()=voter_id) with check(auth.uid()=voter_id);

create table if not exists public.scope_moderation_review_queue(id uuid primary key default gen_random_uuid(),content_type text not null check(content_type in('post','live','blog','profile','picture','comment','message')),content_id text not null,report_count integer not null default 0,status text not null default 'pending' check(status in('pending','reviewing','approved','removed','dismissed')),created_at timestamptz not null default now(),updated_at timestamptz not null default now(),reviewed_by uuid references auth.users(id),reviewed_at timestamptz,unique(content_type,content_id));
alter table public.scope_moderation_review_queue enable row level security;
drop policy if exists scope_moderation_review_queue_owner_only on public.scope_moderation_review_queue;
create policy scope_moderation_review_queue_owner_only on public.scope_moderation_review_queue for all to authenticated using(public.scope_is_owner()) with check(public.scope_is_owner());

create table if not exists public.scope_content_reports(id uuid primary key default gen_random_uuid(),reporter_id uuid not null references auth.users(id) on delete cascade,content_type text not null check(content_type in('post','live','blog','profile','picture','comment','message')),content_id text not null,reason text not null,details text,created_at timestamptz not null default now(),unique(reporter_id,content_type,content_id));
alter table public.scope_content_reports enable row level security;
drop policy if exists scope_content_reports_insert_own on public.scope_content_reports;
create policy scope_content_reports_insert_own on public.scope_content_reports for insert to authenticated with check(auth.uid()=reporter_id);
drop policy if exists scope_content_reports_read_own_or_owner on public.scope_content_reports;
create policy scope_content_reports_read_own_or_owner on public.scope_content_reports for select to authenticated using(auth.uid()=reporter_id or public.scope_is_owner());

create table if not exists public.scope_live_sessions(id uuid primary key default gen_random_uuid(),live_key text not null unique,host_id uuid not null references auth.users(id) on delete cascade,title text not null,mode text not null check(mode in('video','audio','duo')),status text not null default 'live' check(status in('live','ended','under_review')),started_at timestamptz not null default now(),ended_at timestamptz);
alter table public.scope_live_sessions enable row level security;
drop policy if exists scope_live_sessions_read_live on public.scope_live_sessions;
create policy scope_live_sessions_read_live on public.scope_live_sessions for select to authenticated using(status='live' or host_id=auth.uid());
drop policy if exists scope_live_sessions_create_own on public.scope_live_sessions;
create policy scope_live_sessions_create_own on public.scope_live_sessions for insert to authenticated with check(host_id=auth.uid());
drop policy if exists scope_live_sessions_end_own on public.scope_live_sessions;
create policy scope_live_sessions_end_own on public.scope_live_sessions for update to authenticated using(host_id=auth.uid()) with check(host_id=auth.uid());

create table if not exists public.scope_blog_posts(id uuid primary key default gen_random_uuid(),author_id uuid not null references auth.users(id) on delete cascade,title text not null,body text not null,moderation_status text not null default 'visible' check(moderation_status in('visible','under_review','removed')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
alter table public.scope_blog_posts enable row level security;
drop policy if exists scope_blog_posts_read_visible on public.scope_blog_posts;
create policy scope_blog_posts_read_visible on public.scope_blog_posts for select to authenticated using(moderation_status='visible' or author_id=auth.uid() or public.scope_is_owner());
drop policy if exists scope_blog_posts_insert_own on public.scope_blog_posts;
create policy scope_blog_posts_insert_own on public.scope_blog_posts for insert to authenticated with check(author_id=auth.uid());
drop policy if exists scope_blog_posts_update_own on public.scope_blog_posts;
create policy scope_blog_posts_update_own on public.scope_blog_posts for update to authenticated using(author_id=auth.uid()) with check(author_id=auth.uid());

create index if not exists scope_professional_connections_recipient_status_idx on public.scope_professional_connections(recipient_id,status,created_at desc);
create index if not exists scope_content_reports_target_idx on public.scope_content_reports(content_type,content_id,created_at desc);
create index if not exists scope_moderation_review_queue_status_idx on public.scope_moderation_review_queue(status,created_at desc);
create index if not exists scope_live_duel_queue_match_idx on public.scope_live_duel_queue(status,activity_type,country,preferred_country,created_at);

create or replace function public.scope_join_live_duo_activity_queue(p_country text,p_opponent_country text default 'ANY',p_profession text default 'Other',p_custom_profession text default null,p_activity_type text default 'challenge')
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare v_uid uuid:=auth.uid();v_country text:=upper(coalesce(nullif(trim(p_country),''),'OTHER'));v_preferred text:=upper(coalesce(nullif(trim(p_opponent_country),''),'ANY'));v_profession text:=left(coalesce(nullif(trim(p_profession),''),'Other'),80);v_custom text:=left(nullif(trim(p_custom_profession),''),80);v_activity text:=lower(coalesce(nullif(trim(p_activity_type),''),'challenge'));v_candidate public.scope_live_duel_queue%rowtype;v_duel_id uuid;v_queue_id uuid;
begin
 if v_uid is null then raise exception 'Sign in to join the Duo queue.';end if;
 if v_activity not in('task','question_answer','debate','challenge','poll','other') then raise exception 'Choose a valid Duo activity.';end if;
 if v_preferred not in('ANY','KE','TZ','UG','RW','OTHER','NG','GH','ZA','EG','IN','GB','US','CA','AU') then v_preferred:='ANY';end if;
 insert into public.scope_live_duel_queue(user_id,country,preferred_country,profession,custom_profession,activity_type,status,updated_at) values(v_uid,v_country,v_preferred,v_profession,v_custom,v_activity,'waiting',now())
 on conflict(user_id) where status='waiting' do update set country=excluded.country,preferred_country=excluded.preferred_country,profession=excluded.profession,custom_profession=excluded.custom_profession,activity_type=excluded.activity_type,updated_at=now() returning id into v_queue_id;
 select * into v_candidate from public.scope_live_duel_queue q where q.status='waiting' and q.user_id<>v_uid and q.activity_type=v_activity and(v_preferred='ANY' or q.country=v_preferred)and(q.preferred_country='ANY' or q.preferred_country=v_country)and(lower(q.profession)=lower(v_profession)or lower(v_profession) in('any','student')or lower(q.profession) in('any','student'))order by q.created_at for update skip locked limit 1;
 if found then insert into public.scope_live_duels(host_id,guest_id,host_country,guest_country,title,status,updated_at,activity_type,host_profession,guest_profession)values(v_candidate.user_id,v_uid,v_candidate.country,v_country,'Duo: '||v_activity||' · '||v_candidate.country||' vs '||v_country,'invited',now(),v_activity,v_candidate.profession,v_profession)returning id into v_duel_id;
 update public.scope_live_duel_queue set status='matched',matched_duel_id=v_duel_id,updated_at=now()where id in(v_candidate.id,v_queue_id);return jsonb_build_object('status','matched','duel_id',v_duel_id,'activity_type',v_activity);end if;
 return jsonb_build_object('status','waiting','queue_id',v_queue_id,'activity_type',v_activity);
end;$$;
revoke all on function public.scope_join_live_duo_activity_queue(text,text,text,text,text) from public,anon;
grant execute on function public.scope_join_live_duo_activity_queue(text,text,text,text,text) to authenticated;
