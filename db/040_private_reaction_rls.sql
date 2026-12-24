-- Remove permissive reaction policies that could expose private-message reaction metadata.
drop policy if exists "Anyone can view comment reactions" on public.comment_reactions;
drop policy if exists "Users can insert own comment reactions" on public.comment_reactions;
drop policy if exists "Users can update own comment reactions" on public.comment_reactions;
drop policy if exists "Users can delete own comment reactions" on public.comment_reactions;
drop policy if exists scope_comment_reactions_visible_comment_insert on public.comment_reactions;
drop policy if exists scope_comment_reactions_visible_comment_select on public.comment_reactions;
drop policy if exists scope_comment_reactions_visible_comment_update on public.comment_reactions;

create policy scope_comment_reactions_select_visible
on public.comment_reactions for select to authenticated
using (
  exists (
    select 1 from public.post_comments c
    where c.id = comment_reactions.comment_id
  )
);

create policy scope_comment_reactions_insert_visible
on public.comment_reactions for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.post_comments c
    where c.id = comment_reactions.comment_id
  )
);

create policy scope_comment_reactions_update_visible
on public.comment_reactions for update to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.post_comments c
    where c.id = comment_reactions.comment_id
  )
)
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.post_comments c
    where c.id = comment_reactions.comment_id
  )
);

create policy scope_comment_reactions_delete_visible
on public.comment_reactions for delete to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.post_comments c
    where c.id = comment_reactions.comment_id
  )
);

drop policy if exists scope_message_reactions_read on public.scope_message_reactions;
drop policy if exists scope_message_reactions_insert on public.scope_message_reactions;
drop policy if exists scope_message_reactions_update on public.scope_message_reactions;
drop policy if exists scope_message_reactions_delete on public.scope_message_reactions;
drop policy if exists scope_message_reactions_visible_message_insert on public.scope_message_reactions;
drop policy if exists scope_message_reactions_visible_message_select on public.scope_message_reactions;
drop policy if exists scope_message_reactions_visible_message_update on public.scope_message_reactions;

create policy scope_message_reactions_select_visible
on public.scope_message_reactions for select to authenticated
using (
  (message_type = 'direct' and exists (
    select 1 from public.direct_messages m
    where m.id = scope_message_reactions.message_id
      and (m.sender_id = (select auth.uid()) or m.recipient_id = (select auth.uid()))
  ))
  or
  (message_type = 'community' and exists (
    select 1 from public.community_messages m
    where m.id = scope_message_reactions.message_id
      and public.is_community_member(m.community_id)
  ))
);

create policy scope_message_reactions_insert_visible
on public.scope_message_reactions for insert to authenticated
with check (
  user_id = (select auth.uid())
  and (
    (message_type = 'direct' and exists (
      select 1 from public.direct_messages m
      where m.id = scope_message_reactions.message_id
        and (m.sender_id = (select auth.uid()) or m.recipient_id = (select auth.uid()))
    ))
    or
    (message_type = 'community' and exists (
      select 1 from public.community_messages m
      where m.id = scope_message_reactions.message_id
        and public.is_community_member(m.community_id)
    ))
  )
);

create policy scope_message_reactions_update_visible
on public.scope_message_reactions for update to authenticated
using (
  user_id = (select auth.uid())
  and (
    (message_type = 'direct' and exists (
      select 1 from public.direct_messages m
      where m.id = scope_message_reactions.message_id
        and (m.sender_id = (select auth.uid()) or m.recipient_id = (select auth.uid()))
    ))
    or
    (message_type = 'community' and exists (
      select 1 from public.community_messages m
      where m.id = scope_message_reactions.message_id
        and public.is_community_member(m.community_id)
    ))
  )
)
with check (
  user_id = (select auth.uid())
  and (
    (message_type = 'direct' and exists (
      select 1 from public.direct_messages m
      where m.id = scope_message_reactions.message_id
        and (m.sender_id = (select auth.uid()) or m.recipient_id = (select auth.uid()))
    ))
    or
    (message_type = 'community' and exists (
      select 1 from public.community_messages m
      where m.id = scope_message_reactions.message_id
        and public.is_community_member(m.community_id)
    ))
  )
);

create policy scope_message_reactions_delete_visible
on public.scope_message_reactions for delete to authenticated
using (
  user_id = (select auth.uid())
  and (
    (message_type = 'direct' and exists (
      select 1 from public.direct_messages m
      where m.id = scope_message_reactions.message_id
        and (m.sender_id = (select auth.uid()) or m.recipient_id = (select auth.uid()))
    ))
    or
    (message_type = 'community' and exists (
      select 1 from public.community_messages m
      where m.id = scope_message_reactions.message_id
        and public.is_community_member(m.community_id)
    ))
  )
);
