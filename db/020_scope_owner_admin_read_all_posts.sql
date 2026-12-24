-- Restore owner-side visibility of member content without changing member privacy.
-- Members still see posts according to the existing followers_only/public policies.
-- The platform owner can review all posts from the authenticated Owner Centre.
create policy scope_owner_admin_read_all_posts
on public.posts
as permissive
for select
to authenticated
using (public.scope_is_owner());
