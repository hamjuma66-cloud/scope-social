-- Keep founder announcements within the allowed SCOPE activity event types.
-- The activity notification table permits 'announcement' (not 'founder_announcement'),
-- and the push dispatcher maps 'announcement' to each member's announcement preference.

create or replace function private.scope_send_founder_announcement_internal(p_title text, p_message text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_announcement_id uuid;
  v_recipient_count integer := 0;
  v_title text := left(btrim(coalesce(p_title, '')), 120);
  v_message text := left(btrim(coalesce(p_message, '')), 2000);
begin
  if auth.uid() is null or not public.scope_is_owner() then
    raise exception 'Owner access only.' using errcode = '42501';
  end if;
  if v_title = '' or v_message = '' then
    raise exception 'Enter an announcement title and message.' using errcode = '22023';
  end if;

  insert into public.scope_announcements
    (title, message, audience, status, created_by, sent_at)
  values
    (v_title, v_message, 'all', 'sent', auth.uid(), now())
  returning id into v_announcement_id;

  insert into public.scope_announcement_deliveries
    (announcement_id, user_id, delivery_status, delivery_channel, delivered_at)
  select v_announcement_id, p.id, 'delivered', 'in_app', now()
    from public.profiles p;

  get diagnostics v_recipient_count = row_count;

  insert into public.notifications
    (recipient_id, actor_id, type, title, message, link)
  select p.id, auth.uid(), 'founder_announcement', v_title, v_message, '/notifications'
    from public.profiles p;

  insert into public.scope_activity_notifications
    (recipient_id, actor_id, event_type, title, message, target_type, target_id, action_url, metadata)
  select p.id, auth.uid(), 'announcement', v_title, v_message,
         'announcement', v_announcement_id, '/notifications',
         jsonb_build_object('announcement_id', v_announcement_id)
    from public.profiles p;

  update public.scope_announcements
     set recipient_count = v_recipient_count,
         delivered_count = v_recipient_count,
         failed_count = 0,
         updated_at = now()
   where id = v_announcement_id;

  return jsonb_build_object(
    'announcement_id', v_announcement_id,
    'recipient_count', v_recipient_count,
    'delivered_count', v_recipient_count,
    'status', 'sent'
  );
end;
$function$;
