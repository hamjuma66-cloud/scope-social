-- Keep the platform owner's identity out of every member-facing chat surface.
-- Existing rows are retained but are not exposed to ordinary participants.
drop policy if exists scope_owner_private_dm_select on public.direct_messages;
create policy scope_owner_private_dm_select on public.direct_messages
  as restrictive for select to authenticated
  using (not private.scope_is_platform_owner(sender_id) and not private.scope_is_platform_owner(recipient_id));
drop policy if exists scope_owner_private_dm_insert on public.direct_messages;
create policy scope_owner_private_dm_insert on public.direct_messages
  as restrictive for insert to authenticated
  with check (not private.scope_is_platform_owner(sender_id) and not private.scope_is_platform_owner(recipient_id));
drop policy if exists scope_owner_private_dm_update on public.direct_messages;
create policy scope_owner_private_dm_update on public.direct_messages
  as restrictive for update to authenticated
  using (not private.scope_is_platform_owner(sender_id) and not private.scope_is_platform_owner(recipient_id))
  with check (not private.scope_is_platform_owner(sender_id) and not private.scope_is_platform_owner(recipient_id));
drop policy if exists scope_owner_private_dm_delete on public.direct_messages;
create policy scope_owner_private_dm_delete on public.direct_messages
  as restrictive for delete to authenticated
  using (not private.scope_is_platform_owner(sender_id) and not private.scope_is_platform_owner(recipient_id));

drop policy if exists scope_owner_private_community_messages on public.community_messages;
create policy scope_owner_private_community_messages on public.community_messages
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(sender_id))
  with check (not private.scope_is_platform_owner(sender_id));

drop policy if exists scope_owner_private_community_message_reactions on public.community_message_reactions;
create policy scope_owner_private_community_message_reactions on public.community_message_reactions
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_message_reactions on public.scope_message_reactions;
create policy scope_owner_private_message_reactions on public.scope_message_reactions
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_message_replies on public.scope_message_replies;
create policy scope_owner_private_message_replies on public.scope_message_replies
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_voice_messages on public.scope_community_voice_messages;
create policy scope_owner_private_voice_messages on public.scope_community_voice_messages
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_voice_participants on public.scope_community_voice_participants;
create policy scope_owner_private_voice_participants on public.scope_community_voice_participants
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_organization_messages on public.scope_organization_messages;
create policy scope_owner_private_organization_messages on public.scope_organization_messages
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(sender_id))
  with check (not private.scope_is_platform_owner(sender_id));

drop policy if exists scope_owner_private_organization_enquiry_messages on public.scope_organization_enquiry_messages;
create policy scope_owner_private_organization_enquiry_messages on public.scope_organization_enquiry_messages
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(sender_id))
  with check (not private.scope_is_platform_owner(sender_id));

drop policy if exists scope_owner_private_organization_message_reactions on public.scope_organization_message_reactions;
create policy scope_owner_private_organization_message_reactions on public.scope_organization_message_reactions
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_organization_message_reads on public.scope_organization_message_reads;
create policy scope_owner_private_organization_message_reads on public.scope_organization_message_reads
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_proposal_messages on public.scope_proposal_messages;
create policy scope_owner_private_proposal_messages on public.scope_proposal_messages
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(sender_id))
  with check (not private.scope_is_platform_owner(sender_id));
