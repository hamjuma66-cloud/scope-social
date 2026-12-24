-- Private audio attachments for one-to-one and community messages
alter table public.direct_messages
  add column if not exists audio_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'scope-private-messages',
  'scope-private-messages',
  false,
  15728640,
  array['audio/webm','audio/ogg','audio/mpeg','audio/mp4','audio/wav','audio/aac','audio/x-m4a']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists scope_private_message_media_upload on storage.objects;
create policy scope_private_message_media_upload
on storage.objects for insert to authenticated
with check (
  bucket_id = 'scope-private-messages'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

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
  )
);

drop policy if exists scope_private_message_media_update on storage.objects;
create policy scope_private_message_media_update
on storage.objects for update to authenticated
using (
  bucket_id = 'scope-private-messages'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'scope-private-messages'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists scope_private_message_media_delete on storage.objects;
create policy scope_private_message_media_delete
on storage.objects for delete to authenticated
using (
  bucket_id = 'scope-private-messages'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create unique index if not exists scope_message_reactions_one_per_user
on public.scope_message_reactions (message_type, message_id, user_id);

create unique index if not exists comment_reactions_one_per_user
on public.comment_reactions (comment_id, user_id);
