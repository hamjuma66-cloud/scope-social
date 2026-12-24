-- Direct messages must remain visible only to their two participants.
drop policy if exists direct_messages_read_participants on public.direct_messages;
drop policy if exists direct_messages_send_as_self on public.direct_messages;
drop policy if exists scope_dm_delete_participant on public.direct_messages;
drop policy if exists scope_dm_update_participant on public.direct_messages;
drop policy if exists scope_owner_private_dm_delete on public.direct_messages;
drop policy if exists scope_owner_private_dm_insert on public.direct_messages;
drop policy if exists scope_owner_private_dm_select on public.direct_messages;
drop policy if exists scope_owner_private_dm_update on public.direct_messages;

create policy direct_messages_read_participants
on public.direct_messages for select to authenticated
using (
  (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()))
  and not private.scope_is_blocked_between(sender_id, recipient_id)
);

create policy direct_messages_send_as_self
on public.direct_messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and sender_id <> recipient_id
  and not private.scope_is_blocked_between(sender_id, recipient_id)
);

create policy scope_dm_update_receipts
on public.direct_messages for update to authenticated
using (
  (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()))
  and not private.scope_is_blocked_between(sender_id, recipient_id)
)
with check (
  (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()))
  and not private.scope_is_blocked_between(sender_id, recipient_id)
);

create policy scope_dm_delete_sender
on public.direct_messages for delete to authenticated
using (sender_id = (select auth.uid()));

-- Remove broad anon/table privileges. Members may insert only message payload fields,
-- read participant-visible messages, delete their own sent messages, and update receipts.
revoke all on table public.direct_messages from anon, authenticated;
grant select, delete on table public.direct_messages to authenticated;
grant insert(sender_id, recipient_id, content, audio_url, reply_to_text)
on table public.direct_messages to authenticated;
grant update(read_at, delivered_at)
on table public.direct_messages to authenticated;

create or replace function private.scope_edit_direct_message(p_message_id uuid, p_content text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required.';
  end if;
  if p_content is null or length(btrim(p_content)) = 0 or length(p_content) > 5000 then
    raise exception 'Message text must contain 1 to 5000 characters.';
  end if;
  update public.direct_messages
  set content = btrim(p_content), edited_at = now()
  where id = p_message_id
    and sender_id = auth.uid()
    and not private.scope_is_blocked_between(sender_id, recipient_id);
  if not found then
    raise exception 'Message not found or you are not allowed to edit it.';
  end if;
end;
$$;

revoke all on function private.scope_edit_direct_message(uuid,text) from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.scope_edit_direct_message(uuid,text) to authenticated;

create or replace function public.scope_edit_direct_message(p_message_id uuid, p_content text)
returns void
language sql
security invoker
set search_path = ''
as $$
  select private.scope_edit_direct_message(p_message_id, p_content);
$$;

revoke all on function public.scope_edit_direct_message(uuid,text) from public, anon;
grant execute on function public.scope_edit_direct_message(uuid,text) to authenticated;
