-- Owner-only read access for portal moderation.
-- The owner enters portal rooms without creating a membership row, so the
-- founder identity never appears in portal rosters or member activity.
drop policy if exists scope_portal_posts_owner_read on public.scope_portal_posts;
create policy scope_portal_posts_owner_read
  on public.scope_portal_posts
  for select to authenticated
  using (public.scope_is_owner());

drop policy if exists scope_portal_comments_owner_read on public.scope_portal_post_comments;
create policy scope_portal_comments_owner_read
  on public.scope_portal_post_comments
  for select to authenticated
  using (public.scope_is_owner());

drop policy if exists scope_portal_reactions_owner_read on public.scope_portal_post_reactions;
create policy scope_portal_reactions_owner_read
  on public.scope_portal_post_reactions
  for select to authenticated
  using (public.scope_is_owner());

-- Existing owner-only DELETE policies on portal posts/comments and the
-- existing owner-aware portal-file read policy remain the moderation controls.
