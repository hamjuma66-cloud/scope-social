-- Preserve community administration while hiding the platform owner's
-- personal membership row from other members' rosters.
drop policy if exists "Anyone can view community members" on public.community_members;
drop policy if exists "Members can view their community roster" on public.community_members;
drop policy if exists "Admins can manage memberships" on public.community_members;
create policy scope_community_roster_read_hide_platform_owner on public.community_members for select to authenticated using(auth.uid()=user_id or not private.scope_is_platform_owner(user_id));
create policy scope_community_admin_insert_memberships on public.community_members for insert to authenticated with check(is_community_admin(community_id) or auth.uid()=user_id);
create policy scope_community_admin_update_memberships on public.community_members for update to authenticated using(is_community_admin(community_id)) with check(is_community_admin(community_id));
