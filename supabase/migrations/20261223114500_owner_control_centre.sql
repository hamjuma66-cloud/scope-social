alter table public.profiles
  add column if not exists is_hidden_from_public boolean not null default false;
alter table public.profiles enable row level security;

create policy scope_hide_private_founder_profile
  on public.profiles as restrictive
  for select to anon, authenticated
  using (not is_hidden_from_public or id = (select auth.uid()));

alter table public.content_reports
  add column if not exists status text not null default 'open',
  add column if not exists reviewed_by uuid,
  add column if not exists reviewed_at timestamptz,
  add column if not exists resolution text;
alter table public.content_reports enable row level security;

create policy scope_report_visibility
  on public.content_reports as restrictive
  for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_scope_owner());

create table if not exists public.scope_owner_automations (
  id boolean primary key default true check (id),
  default_feed_ranking text not null default 'smart' check (default_feed_ranking in ('smart', 'newest', 'badged')),
  ad_frequency integer not null default 3 check (ad_frequency in (0, 3, 4, 6)),
  welcome_enabled boolean not null default false,
  welcome_title text not null default 'Welcome to SCOPE',
  welcome_message text not null default 'Welcome to SCOPE. Discover, connect, create and grow.',
  founder_profile_owner uuid,
  founder_profile_configured boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

insert into public.scope_owner_automations (id)
values (true)
on conflict (id) do nothing;

create table if not exists public.scope_owner_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 120),
  message text not null check (length(btrim(message)) between 1 and 2000),
  scheduled_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'sent')),
  created_by uuid not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists scope_owner_announcements_pending_idx
  on public.scope_owner_announcements (scheduled_at)
  where status = 'pending';

create table if not exists public.scope_owner_notifications (
  id uuid primary key default gen_random_uuid(),
  announcement_id uuid references public.scope_owner_announcements(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (announcement_id, recipient_id)
);

create index if not exists scope_owner_notifications_recipient_idx
  on public.scope_owner_notifications (recipient_id, created_at desc);

alter table public.scope_owner_automations enable row level security;
alter table public.scope_owner_announcements enable row level security;
alter table public.scope_owner_notifications enable row level security;

create policy scope_owner_announcements_read
  on public.scope_owner_announcements for select to authenticated
  using (public.is_scope_owner());

create policy scope_owner_notifications_read
  on public.scope_owner_notifications for select to authenticated
  using (recipient_id = (select auth.uid()));

create policy scope_owner_notifications_mark_read
  on public.scope_owner_notifications for update to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

grant select on public.scope_owner_announcements to authenticated;
grant select on public.scope_owner_notifications to authenticated;
grant update (read_at) on public.scope_owner_notifications to authenticated;

create or replace function public.scope_get_owner_controls()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  result jsonb;
begin
  if not public.is_scope_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;

  update public.scope_owner_automations
  set founder_profile_owner = auth.uid()
  where id = true and founder_profile_owner is null;

  if exists (
    select 1 from public.scope_owner_automations
    where id = true
      and founder_profile_owner = auth.uid()
      and not founder_profile_configured
  ) then
    update public.profiles
    set is_hidden_from_public = true
    where id = auth.uid();
    update public.scope_owner_automations
    set founder_profile_configured = true
    where id = true and founder_profile_owner = auth.uid();
  end if;

  select jsonb_build_object(
    'profile_hidden', coalesce(p.is_hidden_from_public, false),
    'welcome_enabled', a.welcome_enabled,
    'welcome_title', a.welcome_title,
    'welcome_message', a.welcome_message
  )
  into result
  from public.profiles p
  cross join public.scope_owner_automations a
  where p.id = auth.uid() and a.id = true;

  return coalesce(result, '{}'::jsonb);
end;
$$;

create or replace function public.scope_get_app_controls()
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'feed_ranking', default_feed_ranking,
    'ad_frequency', ad_frequency
  )
  from public.scope_owner_automations
  where id = true;
$$;

create or replace function public.scope_save_app_controls(
  p_feed_ranking text,
  p_ad_frequency integer
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_scope_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;
  if p_feed_ranking not in ('smart', 'newest', 'badged')
     or p_ad_frequency not in (0, 3, 4, 6) then
    raise exception 'Invalid app control setting';
  end if;

  update public.scope_owner_automations
  set default_feed_ranking = p_feed_ranking,
      ad_frequency = p_ad_frequency,
      updated_by = auth.uid(),
      updated_at = now()
  where id = true;
end;
$$;

create or replace function public.scope_set_founder_profile_hidden(p_hidden boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_scope_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;

  update public.profiles
  set is_hidden_from_public = p_hidden
  where id = auth.uid();

  if not found then
    raise exception 'Owner profile not found';
  end if;

  update public.scope_owner_automations
  set founder_profile_owner = auth.uid(),
      founder_profile_configured = true,
      updated_by = auth.uid(),
      updated_at = now()
  where id = true;
end;
$$;

create or replace function public.scope_register_hidden_founder_profile()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.scope_set_founder_profile_hidden(true);
end;
$$;

create or replace function public.scope_save_welcome_automation(
  p_enabled boolean,
  p_title text,
  p_message text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_scope_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;
  if length(btrim(coalesce(p_title, ''))) not between 1 and 120
     or length(btrim(coalesce(p_message, ''))) not between 1 and 2000 then
    raise exception 'Welcome title and message are required';
  end if;

  insert into public.scope_owner_automations (id, welcome_enabled, welcome_title, welcome_message, updated_at, updated_by)
  values (true, p_enabled, btrim(p_title), btrim(p_message), now(), auth.uid())
  on conflict (id) do update
  set welcome_enabled = excluded.welcome_enabled,
      welcome_title = excluded.welcome_title,
      welcome_message = excluded.welcome_message,
      updated_at = excluded.updated_at,
      updated_by = excluded.updated_by;
end;
$$;

create or replace function public.scope_create_owner_announcement(
  p_title text,
  p_message text,
  p_scheduled_at timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  announcement_id uuid;
begin
  if not public.is_scope_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;
  if length(btrim(coalesce(p_title, ''))) not between 1 and 120
     or length(btrim(coalesce(p_message, ''))) not between 1 and 2000 then
    raise exception 'Announcement title and message are required';
  end if;
  if p_scheduled_at is not null and p_scheduled_at < now() - interval '1 minute' then
    raise exception 'Scheduled time must be in the future';
  end if;

  insert into public.scope_owner_announcements (title, message, scheduled_at, created_by)
  values (btrim(p_title), btrim(p_message), coalesce(p_scheduled_at, now()), auth.uid())
  returning id into announcement_id;

  return announcement_id;
end;
$$;

create or replace function public.scope_list_owner_announcements()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_scope_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(to_jsonb(announcements) order by announcements.created_at desc)
    from (
      select id, title, message, scheduled_at, status, created_at, sent_at
      from public.scope_owner_announcements
      order by created_at desc
      limit 50
    ) announcements
  ), '[]'::jsonb);
end;
$$;

create or replace function public.scope_list_owner_reports()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_scope_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(to_jsonb(owner_reports) order by owner_reports.created_at desc)
    from (
      select r.*
      from public.content_reports r
      order by r.created_at desc
      limit 100
    ) owner_reports
  ), '[]'::jsonb);
end;
$$;

create or replace function public.scope_update_owner_report(
  p_report_id text,
  p_status text,
  p_resolution text default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_scope_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;
  if p_status not in ('open', 'reviewed', 'resolved', 'dismissed') then
    raise exception 'Invalid report status';
  end if;

  update public.content_reports
  set status = p_status,
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      resolution = left(btrim(coalesce(p_resolution, '')), 500)
  where id::text = p_report_id;

  if not found then
    raise exception 'Report not found';
  end if;
end;
$$;

create or replace function public.scope_dispatch_owner_announcements()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  item record;
  delivered integer := 0;
  inserted_count integer;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Service role required' using errcode = '42501';
  end if;

  for item in
    select id, title, message
    from public.scope_owner_announcements
    where status = 'pending' and scheduled_at <= now()
    order by scheduled_at
    limit 25
    for update skip locked
  loop
    insert into public.scope_owner_notifications (announcement_id, recipient_id, title, message)
    select item.id, u.id, item.title, item.message
    from auth.users u
    on conflict (announcement_id, recipient_id) do nothing;
    get diagnostics inserted_count = row_count;
    delivered := delivered + inserted_count;

    update public.scope_owner_announcements
    set status = 'sent', sent_at = now()
    where id = item.id;
  end loop;

  return delivered;
end;
$$;

create or replace function public.scope_send_welcome_notification()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  automation public.scope_owner_automations%rowtype;
begin
  select * into automation
  from public.scope_owner_automations
  where id = true;

  if automation.welcome_enabled then
    insert into public.scope_owner_notifications (recipient_id, title, message)
    values (new.id, automation.welcome_title, automation.welcome_message);
  end if;
  return new;
end;
$$;

drop trigger if exists scope_send_welcome_notification on auth.users;
create trigger scope_send_welcome_notification
  after insert on auth.users
  for each row execute function public.scope_send_welcome_notification();

revoke all on function public.scope_get_owner_controls() from public, anon;
revoke all on function public.scope_get_app_controls() from public, anon;
revoke all on function public.scope_save_app_controls(text, integer) from public, anon;
revoke all on function public.scope_set_founder_profile_hidden(boolean) from public, anon;
revoke all on function public.scope_register_hidden_founder_profile() from public, anon;
revoke all on function public.scope_save_welcome_automation(boolean, text, text) from public, anon;
revoke all on function public.scope_create_owner_announcement(text, text, timestamptz) from public, anon;
revoke all on function public.scope_list_owner_announcements() from public, anon;
revoke all on function public.scope_list_owner_reports() from public, anon;
revoke all on function public.scope_update_owner_report(text, text, text) from public, anon;
revoke all on function public.scope_dispatch_owner_announcements() from public, anon, authenticated;
revoke all on function public.scope_send_welcome_notification() from public, anon, authenticated;

grant execute on function public.scope_get_owner_controls() to authenticated;
grant execute on function public.scope_get_app_controls() to authenticated;
grant execute on function public.scope_save_app_controls(text, integer) to authenticated;
grant execute on function public.scope_set_founder_profile_hidden(boolean) to authenticated;
grant execute on function public.scope_register_hidden_founder_profile() to authenticated;
grant execute on function public.scope_save_welcome_automation(boolean, text, text) to authenticated;
grant execute on function public.scope_create_owner_announcement(text, text, timestamptz) to authenticated;
grant execute on function public.scope_list_owner_announcements() to authenticated;
grant execute on function public.scope_list_owner_reports() to authenticated;
grant execute on function public.scope_update_owner_report(text, text, text) to authenticated;
grant execute on function public.scope_dispatch_owner_announcements() to service_role;
