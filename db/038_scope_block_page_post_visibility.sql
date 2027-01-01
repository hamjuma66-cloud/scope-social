-- Preserve the user-block boundary for public page posts.
-- Earlier blocking migration 009 excluded content from either side of a block,
-- but migration 010 replaced that policy and its public-page branch omitted
-- the block predicate. This migration restores the same bidirectional rule
-- for both personal and page-authored posts without changing own-post access.

drop policy if exists "Followers can view member statuses" on public.posts;

create policy "Followers can view member statuses"
on public.posts
for select
to authenticated
using (
  auth.uid() = user_id
  or (
    moderation_status = 'visible'
    and not private.scope_is_blocked_between(auth.uid(), posts.user_id)
    and (
      (
        posts.page_id is not null
        and exists (
          select 1
          from public.scope_pages pg
          where pg.id = posts.page_id
            and pg.visibility = 'public'
        )
      )
      or (
        posts.page_id is null
        and public.scope_is_following(posts.user_id)
        and not private.scope_is_platform_owner(posts.user_id)
      )
    )
  )
);

comment on policy "Followers can view member statuses" on public.posts is
  'Members can view their own posts; other posts require visible moderation, no block in either direction, and either a public page or an eligible followed member.';
