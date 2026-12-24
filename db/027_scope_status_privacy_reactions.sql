-- SCOPE status privacy, reactions, and interaction visibility
-- Normalize legacy audience values so RLS can correctly apply public/follower/private visibility.
update public.scope_status_updates
set audience = lower(audience)
where upper(audience) in ('PUBLIC','FOLLOWERS','PRIVATE');

alter table public.scope_status_updates
  alter column audience set default 'followers';

-- New status media is private. Public post/media assets remain in the existing public bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'scope-private-statuses',
  'scope-private-statuses',
  false,
  26214400,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists scope_private_status_media_upload on storage.objects;
create policy scope_private_status_media_upload
on storage.objects for insert to authenticated
with check (
  bucket_id = 'scope-private-statuses'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists scope_private_status_media_read on storage.objects;
create policy scope_private_status_media_read
on storage.objects for select to authenticated
using (
  bucket_id = 'scope-private-statuses'
  and exists (
    select 1 from public.scope_status_updates s
    where s.media_url = storage.objects.name
  )
);

drop policy if exists scope_private_status_media_update on storage.objects;
create policy scope_private_status_media_update
on storage.objects for update to authenticated
using (
  bucket_id = 'scope-private-statuses'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'scope-private-statuses'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists scope_private_status_media_delete on storage.objects;
create policy scope_private_status_media_delete
on storage.objects for delete to authenticated
using (
  bucket_id = 'scope-private-statuses'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create table if not exists public.scope_status_update_reactions (
  id uuid primary key default gen_random_uuid(),
  status_id uuid not null references public.scope_status_updates(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction_type text not null check (reaction_type in ('like','love','laugh','wow','care','pray')),
  created_at timestamptz not null default now(),
  constraint scope_status_update_reactions_one_per_user unique (status_id, user_id)
);

alter table public.scope_status_update_reactions enable row level security;

drop policy if exists scope_status_update_reactions_select on public.scope_status_update_reactions;
create policy scope_status_update_reactions_select
on public.scope_status_update_reactions for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.scope_status_updates s
    where s.id = scope_status_update_reactions.status_id
  )
);

drop policy if exists scope_status_update_reactions_insert on public.scope_status_update_reactions;
create policy scope_status_update_reactions_insert
on public.scope_status_update_reactions for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.scope_status_updates s
    where s.id = scope_status_update_reactions.status_id
      and s.user_id <> (select auth.uid())
      and s.expires_at > now()
  )
);

drop policy if exists scope_status_update_reactions_update on public.scope_status_update_reactions;
create policy scope_status_update_reactions_update
on public.scope_status_update_reactions for update to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.scope_status_updates s
    where s.id = scope_status_update_reactions.status_id
      and s.user_id <> (select auth.uid())
      and s.expires_at > now()
  )
)
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.scope_status_updates s
    where s.id = scope_status_update_reactions.status_id
      and s.user_id <> (select auth.uid())
      and s.expires_at > now()
  )
);

drop policy if exists scope_status_update_reactions_delete on public.scope_status_update_reactions;
create policy scope_status_update_reactions_delete
on public.scope_status_update_reactions for delete to authenticated
using (user_id = (select auth.uid()));

-- Add a restrictive visibility layer so related interactions cannot be read or
-- written when the parent post/comment/message is not visible to the member.
drop policy if exists scope_post_comments_visible_post_select on public.post_comments;
create policy scope_post_comments_visible_post_select
on public.post_comments as restrictive for select to authenticated
using (exists (select 1 from public.posts p where p.id = post_comments.post_id));

drop policy if exists scope_post_comments_visible_post_insert on public.post_comments;
create policy scope_post_comments_visible_post_insert
on public.post_comments as restrictive for insert to authenticated
with check (exists (select 1 from public.posts p where p.id = post_comments.post_id));

drop policy if exists scope_post_reactions_visible_post_select on public.post_reactions;
create policy scope_post_reactions_visible_post_select
on public.post_reactions as restrictive for select to authenticated
using (exists (select 1 from public.posts p where p.id = post_reactions.post_id));

drop policy if exists scope_post_reactions_visible_post_insert on public.post_reactions;
create policy scope_post_reactions_visible_post_insert
on public.post_reactions as restrictive for insert to authenticated
with check (exists (select 1 from public.posts p where p.id = post_reactions.post_id));

drop policy if exists scope_post_reactions_visible_post_update on public.post_reactions;
create policy scope_post_reactions_visible_post_update
on public.post_reactions as restrictive for update to authenticated
using (exists (select 1 from public.posts p where p.id = post_reactions.post_id))
with check (exists (select 1 from public.posts p where p.id = post_reactions.post_id));

drop policy if exists scope_comment_reactions_visible_comment_select on public.comment_reactions;
create policy scope_comment_reactions_visible_comment_select
on public.comment_reactions as restrictive for select to authenticated
using (exists (select 1 from public.post_comments c where c.id = comment_reactions.comment_id));

drop policy if exists scope_comment_reactions_visible_comment_insert on public.comment_reactions;
create policy scope_comment_reactions_visible_comment_insert
on public.comment_reactions as restrictive for insert to authenticated
with check (exists (select 1 from public.post_comments c where c.id = comment_reactions.comment_id));

drop policy if exists scope_comment_reactions_visible_comment_update on public.comment_reactions;
create policy scope_comment_reactions_visible_comment_update
on public.comment_reactions as restrictive for update to authenticated
using (exists (select 1 from public.post_comments c where c.id = comment_reactions.comment_id))
with check (exists (select 1 from public.post_comments c where c.id = comment_reactions.comment_id));

drop policy if exists scope_message_reactions_visible_message_select on public.scope_message_reactions;
create policy scope_message_reactions_visible_message_select
on public.scope_message_reactions as restrictive for select to authenticated
using (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m where m.id = scope_message_reactions.message_id
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m where m.id = scope_message_reactions.message_id
  ))
);

drop policy if exists scope_message_reactions_visible_message_insert on public.scope_message_reactions;
create policy scope_message_reactions_visible_message_insert
on public.scope_message_reactions as restrictive for insert to authenticated
with check (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m where m.id = scope_message_reactions.message_id
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m where m.id = scope_message_reactions.message_id
  ))
);

drop policy if exists scope_message_reactions_visible_message_update on public.scope_message_reactions;
create policy scope_message_reactions_visible_message_update
on public.scope_message_reactions as restrictive for update to authenticated
using (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m where m.id = scope_message_reactions.message_id
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m where m.id = scope_message_reactions.message_id
  ))
)
with check (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m where m.id = scope_message_reactions.message_id
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m where m.id = scope_message_reactions.message_id
  ))
);

drop policy if exists scope_message_replies_visible_message_select on public.scope_message_replies;
create policy scope_message_replies_visible_message_select
on public.scope_message_replies as restrictive for select to authenticated
using (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m where m.id = scope_message_replies.parent_message_id
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m where m.id = scope_message_replies.parent_message_id
  ))
);

drop policy if exists scope_message_replies_visible_message_insert on public.scope_message_replies;
create policy scope_message_replies_visible_message_insert
on public.scope_message_replies as restrictive for insert to authenticated
with check (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m where m.id = scope_message_replies.parent_message_id
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m where m.id = scope_message_replies.parent_message_id
  ))
);

drop policy if exists scope_message_replies_visible_message_update on public.scope_message_replies;
create policy scope_message_replies_visible_message_update
on public.scope_message_replies as restrictive for update to authenticated
using (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m where m.id = scope_message_replies.parent_message_id
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m where m.id = scope_message_replies.parent_message_id
  ))
)
with check (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m where m.id = scope_message_replies.parent_message_id
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m where m.id = scope_message_replies.parent_message_id
  ))
);
