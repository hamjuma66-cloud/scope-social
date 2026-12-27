-- The owner can moderate reported items through controlled review tools,
-- but must not browse members' private conversations as a normal participant.
drop policy if exists scope_owner_private_community_chat_read on public.community_messages;
create policy scope_owner_private_community_chat_read on public.community_messages
  as restrictive for select to authenticated
  using (not public.scope_is_owner());

drop policy if exists scope_owner_private_community_reactions_read on public.community_message_reactions;
create policy scope_owner_private_community_reactions_read on public.community_message_reactions
  as restrictive for select to authenticated
  using (not public.scope_is_owner());

drop policy if exists scope_owner_private_voice_messages_read on public.scope_community_voice_messages;
create policy scope_owner_private_voice_messages_read on public.scope_community_voice_messages
  as restrictive for select to authenticated
  using (not public.scope_is_owner());

drop policy if exists scope_owner_private_voice_participants_read on public.scope_community_voice_participants;
create policy scope_owner_private_voice_participants_read on public.scope_community_voice_participants
  as restrictive for select to authenticated
  using (not public.scope_is_owner());

drop policy if exists scope_owner_private_organization_messages_read on public.scope_organization_messages;
create policy scope_owner_private_organization_messages_read on public.scope_organization_messages
  as restrictive for select to authenticated
  using (not public.scope_is_owner());

drop policy if exists scope_owner_private_organization_enquiry_messages_read on public.scope_organization_enquiry_messages;
create policy scope_owner_private_organization_enquiry_messages_read on public.scope_organization_enquiry_messages
  as restrictive for select to authenticated
  using (not public.scope_is_owner());

drop policy if exists scope_owner_private_organization_message_reactions_read on public.scope_organization_message_reactions;
create policy scope_owner_private_organization_message_reactions_read on public.scope_organization_message_reactions
  as restrictive for select to authenticated
  using (not public.scope_is_owner());

drop policy if exists scope_owner_private_organization_message_reads_read on public.scope_organization_message_reads;
create policy scope_owner_private_organization_message_reads_read on public.scope_organization_message_reads
  as restrictive for select to authenticated
  using (not public.scope_is_owner());

drop policy if exists scope_owner_private_proposal_messages_read on public.scope_proposal_messages;
create policy scope_owner_private_proposal_messages_read on public.scope_proposal_messages
  as restrictive for select to authenticated
  using (not public.scope_is_owner());
