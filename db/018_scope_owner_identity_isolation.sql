-- Keep the platform owner account private and route public contact through the SCOPE page/AI.
-- Restrictive policies are layered over the existing member policies.
create policy scope_owner_private_follows_insert on public.follows
as restrictive for insert to authenticated
with check (
  not private.scope_is_platform_owner(follower_id)
  and not private.scope_is_platform_owner(following_id)
);
create policy scope_owner_private_follows_delete on public.follows
as restrictive for delete to authenticated
using (
  not private.scope_is_platform_owner(follower_id)
  and not private.scope_is_platform_owner(following_id)
);

create policy scope_owner_private_dm_select on public.direct_messages
as restrictive for select to authenticated
using (
  not private.scope_is_platform_owner(sender_id)
  and not private.scope_is_platform_owner(recipient_id)
);
create policy scope_owner_private_dm_insert on public.direct_messages
as restrictive for insert to authenticated
with check (
  not private.scope_is_platform_owner(sender_id)
  and not private.scope_is_platform_owner(recipient_id)
);
create policy scope_owner_private_dm_update on public.direct_messages
as restrictive for update to authenticated
using (
  not private.scope_is_platform_owner(sender_id)
  and not private.scope_is_platform_owner(recipient_id)
)
with check (
  not private.scope_is_platform_owner(sender_id)
  and not private.scope_is_platform_owner(recipient_id)
);
create policy scope_owner_private_dm_delete on public.direct_messages
as restrictive for delete to authenticated
using (
  not private.scope_is_platform_owner(sender_id)
  and not private.scope_is_platform_owner(recipient_id)
);

create policy scope_owner_private_professional_connections_insert on public.scope_professional_connections
as restrictive for insert to authenticated
with check (
  not private.scope_is_platform_owner(requester_id)
  and not private.scope_is_platform_owner(recipient_id)
);
create policy scope_owner_private_professional_connections_select on public.scope_professional_connections
as restrictive for select to authenticated
using (
  not private.scope_is_platform_owner(requester_id)
  and not private.scope_is_platform_owner(recipient_id)
);
create policy scope_owner_private_professional_connections_update on public.scope_professional_connections
as restrictive for update to authenticated
using (
  not private.scope_is_platform_owner(requester_id)
  and not private.scope_is_platform_owner(recipient_id)
)
with check (
  not private.scope_is_platform_owner(requester_id)
  and not private.scope_is_platform_owner(recipient_id)
);

create policy scope_owner_private_page_follows_insert on public.scope_page_followers
as restrictive for insert to authenticated
with check (not private.scope_is_platform_owner(user_id));
create policy scope_owner_private_page_follows_delete on public.scope_page_followers
as restrictive for delete to authenticated
using (not private.scope_is_platform_owner(user_id));

create policy scope_owner_page_only_posts_insert on public.posts
as restrictive for insert to authenticated
with check (
  not private.scope_is_platform_owner(user_id)
  or (
    page_id is not null
    and exists (
      select 1 from public.scope_pages pg
      where pg.id = posts.page_id
        and pg.owner_id = auth.uid()
        and pg.is_official = true
        and pg.username = 'scope'
        and pg.visibility = 'public'
    )
  )
);
create policy scope_owner_page_only_posts_update on public.posts
as restrictive for update to authenticated
using (
  not private.scope_is_platform_owner(user_id)
  or (
    page_id is not null
    and exists (
      select 1 from public.scope_pages pg
      where pg.id = posts.page_id
        and pg.owner_id = auth.uid()
        and pg.is_official = true
        and pg.username = 'scope'
    )
  )
)
with check (
  not private.scope_is_platform_owner(user_id)
  or (
    page_id is not null
    and exists (
      select 1 from public.scope_pages pg
      where pg.id = posts.page_id
        and pg.owner_id = auth.uid()
        and pg.is_official = true
        and pg.username = 'scope'
    )
  )
);

create policy scope_owner_private_comments_insert on public.post_comments
as restrictive for insert to authenticated
with check (not private.scope_is_platform_owner(user_id));
create policy scope_owner_private_comments_update on public.post_comments
as restrictive for update to authenticated
using (not private.scope_is_platform_owner(user_id))
with check (not private.scope_is_platform_owner(user_id));

create policy scope_owner_private_reactions_insert on public.post_reactions
as restrictive for insert to authenticated
with check (not private.scope_is_platform_owner(user_id));
create policy scope_owner_private_reactions_update on public.post_reactions
as restrictive for update to authenticated
using (not private.scope_is_platform_owner(user_id))
with check (not private.scope_is_platform_owner(user_id));

