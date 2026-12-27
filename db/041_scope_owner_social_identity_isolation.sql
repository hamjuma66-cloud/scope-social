-- Hide the platform owner's personal identity from member-authored social surfaces.
-- Rows are retained; ordinary members cannot discover the owner as a participant.
drop policy if exists scope_owner_private_identity_community_members on public.community_members;
create policy scope_owner_private_identity_community_members on public.community_members as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_community_discussions on public.community_discussions;
create policy scope_owner_private_identity_community_discussions on public.community_discussions as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_community_discussion_replies on public.community_discussion_replies;
create policy scope_owner_private_identity_community_discussion_replies on public.community_discussion_replies as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_community_discussion_reactions on public.community_discussion_reactions;
create policy scope_owner_private_identity_community_discussion_reactions on public.community_discussion_reactions as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_comment_reactions on public.comment_reactions;
create policy scope_owner_private_identity_comment_reactions on public.comment_reactions as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_status_items on public.scope_status_items;
create policy scope_owner_private_identity_scope_status_items on public.scope_status_items as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_status_reactions on public.scope_status_reactions;
create policy scope_owner_private_identity_scope_status_reactions on public.scope_status_reactions as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_status_update_reactions on public.scope_status_update_reactions;
create policy scope_owner_private_identity_scope_status_update_reactions on public.scope_status_update_reactions as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_organization_followers on public.scope_organization_followers;
create policy scope_owner_private_identity_scope_organization_followers on public.scope_organization_followers as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_organization_post_reactions on public.scope_organization_post_reactions;
create policy scope_owner_private_identity_scope_organization_post_reactions on public.scope_organization_post_reactions as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_page_followers on public.scope_page_followers;
create policy scope_owner_private_identity_scope_page_followers on public.scope_page_followers as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_portal_memberships on public.scope_portal_memberships;
create policy scope_owner_private_identity_scope_portal_memberships on public.scope_portal_memberships as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_portal_posts on public.scope_portal_posts;
create policy scope_owner_private_identity_scope_portal_posts on public.scope_portal_posts as restrictive for all to authenticated using (not private.scope_is_platform_owner(author_id)) with check (not private.scope_is_platform_owner(author_id));

drop policy if exists scope_owner_private_identity_scope_portal_post_comments on public.scope_portal_post_comments;
create policy scope_owner_private_identity_scope_portal_post_comments on public.scope_portal_post_comments as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_portal_post_reactions on public.scope_portal_post_reactions;
create policy scope_owner_private_identity_scope_portal_post_reactions on public.scope_portal_post_reactions as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_identity_scope_workspace_discussions on public.scope_workspace_discussions;
create policy scope_owner_private_identity_scope_workspace_discussions on public.scope_workspace_discussions as restrictive for all to authenticated using (not private.scope_is_platform_owner(author_id)) with check (not private.scope_is_platform_owner(author_id));

drop policy if exists scope_owner_private_identity_scope_workspace_discussion_replies on public.scope_workspace_discussion_replies;
create policy scope_owner_private_identity_scope_workspace_discussion_replies on public.scope_workspace_discussion_replies as restrictive for all to authenticated using (not private.scope_is_platform_owner(author_id)) with check (not private.scope_is_platform_owner(author_id));

drop policy if exists scope_owner_private_identity_scope_workspace_discussion_reactions on public.scope_workspace_discussion_reactions;
create policy scope_owner_private_identity_scope_workspace_discussion_reactions on public.scope_workspace_discussion_reactions as restrictive for all to authenticated using (not private.scope_is_platform_owner(user_id)) with check (not private.scope_is_platform_owner(user_id));

drop policy if exists scope_owner_private_notification_actor on public.notifications;
create policy scope_owner_private_notification_actor on public.notifications
  as restrictive for select to authenticated
  using (not private.scope_is_platform_owner(actor_id));

drop policy if exists scope_owner_private_badge_identity on public.scope_user_badges;
create policy scope_owner_private_badge_identity on public.scope_user_badges
  as restrictive for select to authenticated
  using (not private.scope_is_platform_owner(user_id));

create or replace function public.scope_portal_member_directory(p_portal_id uuid)
returns table(user_id uuid, display_name text, username text, avatar_url text, country text, institution text, course text, profession text, organization_name text, member_role text, joined_at timestamptz)
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
 select m.user_id,
  coalesce(nullif(to_jsonb(pr)->>'display_name',''),nullif(to_jsonb(pr)->>'full_name',''),nullif(to_jsonb(pr)->>'username',''),'SCOPE member') as display_name,
  nullif(to_jsonb(pr)->>'username','') as username,
  coalesce(nullif(to_jsonb(pr)->>'avatar_url',''),nullif(to_jsonb(pr)->>'profile_image_url','')) as avatar_url,
  m.country,m.institution,m.course,m.profession,m.organization_name,m.member_role,m.created_at as joined_at
 from public.scope_portal_memberships m
 left join public.profiles pr on pr.id=m.user_id
 where m.portal_id=p_portal_id
  and m.verification_status='approved'
  and not private.scope_is_platform_owner(m.user_id)
  and (public.scope_is_owner() or exists (
    select 1 from public.scope_portal_memberships mine
    where mine.portal_id=p_portal_id and mine.user_id=auth.uid() and mine.verification_status='approved'
  ))
 order by m.created_at desc;
$function$;
revoke all on function public.scope_portal_member_directory(uuid) from public, anon;
grant execute on function public.scope_portal_member_directory(uuid) to authenticated;
