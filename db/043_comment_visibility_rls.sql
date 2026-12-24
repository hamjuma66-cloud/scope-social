-- Consolidate comment RLS so visibility, moderation, blocking, and authorship are enforced together.
drop policy if exists "Users can delete own comments" on public.post_comments;
drop policy if exists comments_delete_author_or_owner on public.post_comments;
drop policy if exists comments_public_read on public.post_comments;
drop policy if exists comments_user_delete on public.post_comments;
drop policy if exists comments_user_insert on public.post_comments;
drop policy if exists comments_user_update on public.post_comments;
drop policy if exists scope_owner_private_comments_insert on public.post_comments;
drop policy if exists scope_owner_private_comments_update on public.post_comments;
drop policy if exists scope_post_comments_visible_post_insert on public.post_comments;
drop policy if exists scope_post_comments_visible_post_select on public.post_comments;

create policy scope_comments_select_visible_post
on public.post_comments for select to authenticated
using (
  (user_id = (select auth.uid()) or moderation_status = 'visible')
  and exists (
    select 1 from public.posts p
    where p.id = post_comments.post_id
      and not private.scope_is_blocked_between(p.user_id, post_comments.user_id)
  )
  and not private.scope_is_blocked_between((select auth.uid()), user_id)
  and (
    not private.scope_is_platform_owner(user_id)
    or (
      page_id is not null
      and exists (
        select 1 from public.scope_pages pg
        where pg.id = post_comments.page_id
          and pg.owner_id = post_comments.user_id
          and pg.is_official = true
          and pg.username = 'scope'
          and pg.visibility = 'public'
      )
    )
  )
);

create policy scope_comments_insert_visible_post
on public.post_comments for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.posts p
    where p.id = post_comments.post_id
      and not private.scope_is_blocked_between(p.user_id, (select auth.uid()))
  )
  and (
    parent_id is null
    or exists (
      select 1 from public.post_comments parent
      where parent.id = post_comments.parent_id
        and parent.post_id = post_comments.post_id
        and (parent.moderation_status = 'visible' or parent.user_id = (select auth.uid()))
    )
  )
  and (
    not private.scope_is_platform_owner(user_id)
    or (
      page_id is not null
      and exists (
        select 1 from public.scope_pages pg
        where pg.id = post_comments.page_id
          and pg.owner_id = (select auth.uid())
          and pg.is_official = true
          and pg.username = 'scope'
          and pg.visibility = 'public'
      )
    )
  )
);

create policy scope_comments_update_own_visible_post
on public.post_comments for update to authenticated
using (
  user_id = (select auth.uid())
  and exists (select 1 from public.posts p where p.id = post_comments.post_id)
)
with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.posts p where p.id = post_comments.post_id)
);

create policy scope_comments_delete_own_or_owner
on public.post_comments for delete to authenticated
using (
  user_id = (select auth.uid()) or public.scope_is_owner()
);
