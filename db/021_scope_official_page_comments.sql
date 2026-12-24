-- Allow the platform owner to comment publicly only as the official SCOPE page.
alter table public.post_comments add column if not exists page_id uuid references public.scope_pages(id) on delete set null;
drop policy if exists scope_owner_private_comments_insert on public.post_comments;
create policy scope_owner_private_comments_insert on public.post_comments as restrictive for insert to authenticated
with check (not private.scope_is_platform_owner(user_id) or (page_id is not null and user_id=auth.uid() and exists(select 1 from public.scope_pages pg where pg.id=post_comments.page_id and pg.owner_id=auth.uid() and pg.is_official=true and pg.username='scope' and pg.visibility='public')));
drop policy if exists scope_owner_private_comments_update on public.post_comments;
create policy scope_owner_private_comments_update on public.post_comments as restrictive for update to authenticated
using (not private.scope_is_platform_owner(user_id) or (page_id is not null and exists(select 1 from public.scope_pages pg where pg.id=post_comments.page_id and pg.owner_id=auth.uid() and pg.is_official=true and pg.username='scope')))
with check (not private.scope_is_platform_owner(user_id) or (page_id is not null and exists(select 1 from public.scope_pages pg where pg.id=post_comments.page_id and pg.owner_id=auth.uid() and pg.is_official=true and pg.username='scope' and pg.visibility='public')));
drop policy if exists comments_public_read on public.post_comments;
create policy comments_public_read on public.post_comments for select to authenticated using (
 (auth.uid()=user_id or moderation_status='visible')
 and (not private.scope_is_platform_owner(user_id) or (page_id is not null and exists(select 1 from public.scope_pages pg where pg.id=post_comments.page_id and pg.owner_id=post_comments.user_id and pg.is_official=true and pg.username='scope' and pg.visibility='public')))
 and not private.scope_is_blocked_between(auth.uid(),user_id)
 and not exists(select 1 from public.posts p where p.id=post_comments.post_id and private.scope_is_blocked_between(p.user_id,post_comments.user_id))
);