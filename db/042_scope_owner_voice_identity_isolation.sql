-- Extend owner invisibility to voice-room identities and call history.
drop policy if exists scope_owner_private_call_logs on public.scope_call_logs;
create policy scope_owner_private_call_logs on public.scope_call_logs
  as restrictive for all to authenticated
  using (
    not private.scope_is_platform_owner(caller_id)
    and not private.scope_is_platform_owner(recipient_id)
  )
  with check (
    not private.scope_is_platform_owner(caller_id)
    and not private.scope_is_platform_owner(recipient_id)
  );

drop policy if exists scope_owner_private_voice_rooms on public.scope_community_voice_rooms;
create policy scope_owner_private_voice_rooms on public.scope_community_voice_rooms
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(created_by))
  with check (not private.scope_is_platform_owner(created_by));

drop policy if exists scope_owner_private_voice_requests on public.scope_community_voice_requests;
create policy scope_owner_private_voice_requests on public.scope_community_voice_requests
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));
