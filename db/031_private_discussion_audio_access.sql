-- Extend private audio access to discussion voice replies
drop policy if exists scope_private_message_media_read on storage.objects;
create policy scope_private_message_media_read
on storage.objects for select to authenticated
using (
  bucket_id = 'scope-private-messages'
  and (
    exists (
      select 1 from public.direct_messages dm
      where dm.audio_url = storage.objects.name
    )
    or exists (
      select 1 from public.community_messages cm
      where cm.audio_url = storage.objects.name
    )
    or exists (
      select 1 from public.community_discussion_replies cr
      where cr.audio_url = storage.objects.name
    )
  )
);
