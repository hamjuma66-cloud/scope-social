-- Restrict post reactions to posts the member is actually allowed to view.
drop policy if exists "Users can add own reactions" on public.post_reactions;
drop policy if exists "Users can delete own reactions" on public.post_reactions;
drop policy if exists "Users can update own reactions" on public.post_reactions;
drop policy if exists reactions_public_read on public.post_reactions;
drop policy if exists reactions_user_delete on public.post_reactions;
drop policy if exists reactions_user_insert on public.post_reactions;
drop policy if exists reactions_user_update on public.post_reactions;
drop policy if exists scope_owner_private_reactions_insert on public.post_reactions;
drop policy if exists scope_owner_private_reactions_update on public.post_reactions;
drop policy if exists scope_post_reactions_visible_post_insert on public.post_reactions;
drop policy if exists scope_post_reactions_visible_post_select on public.post_reactions;
drop policy if exists scope_post_reactions_visible_post_update on public.post_reactions;

create policy scope_post_reactions_select_visible
on public.post_reactions for select to authenticated
using (
  not private.scope_is_platform_owner(user_id)
  and exists (
    select 1 from public.posts p
    where p.id = post_reactions.post_id
  )
);

create policy scope_post_reactions_insert_visible
on public.post_reactions for insert to authenticated
with check (
  user_id = (select auth.uid())
  and not private.scope_is_platform_owner(user_id)
  and exists (
    select 1 from public.posts p
    where p.id = post_reactions.post_id
  )
);

create policy scope_post_reactions_update_visible
on public.post_reactions for update to authenticated
using (
  user_id = (select auth.uid())
  and not private.scope_is_platform_owner(user_id)
  and exists (
    select 1 from public.posts p
    where p.id = post_reactions.post_id
  )
)
with check (
  user_id = (select auth.uid())
  and not private.scope_is_platform_owner(user_id)
  and exists (
    select 1 from public.posts p
    where p.id = post_reactions.post_id
  )
);

create policy scope_post_reactions_delete_visible
on public.post_reactions for delete to authenticated
using (
  user_id = (select auth.uid())
  and not private.scope_is_platform_owner(user_id)
  and exists (
    select 1 from public.posts p
    where p.id = post_reactions.post_id
  )
);
