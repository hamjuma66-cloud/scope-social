-- SCOPE community join-request approvals
-- Adds a shared setting for whether ordinary community members may review requests.
-- Applied to the SCOPE target project ngkuopgaikdbcaooqotq.

alter table public.communities
  add column if not exists members_can_approve_requests boolean not null default false;

create or replace function private.scope_can_approve_community_requests(p_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, auth, private
as $$
  select auth.uid() is not null
    and exists (
      select 1 from public.communities c
      where c.id = p_community_id and c.members_can_approve_requests = true
    )
    and exists (
      select 1 from public.community_members cm
      where cm.community_id = p_community_id and cm.user_id = auth.uid()
    );
$$;

revoke all on function private.scope_can_approve_community_requests(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.scope_can_approve_community_requests(uuid) to authenticated;

drop policy if exists "Community admins can update approval settings" on public.communities;
create policy "Community admins can update approval settings"
  on public.communities for update to authenticated
  using (public.is_community_admin(id))
  with check (public.is_community_admin(id));

drop policy if exists "Enabled members can view join requests" on public.join_requests;
create policy "Enabled members can view join requests"
  on public.join_requests for select to authenticated
  using (private.scope_can_approve_community_requests(community_id));

drop policy if exists "Enabled members can review join requests" on public.join_requests;
create policy "Enabled members can review join requests"
  on public.join_requests for update to authenticated
  using (private.scope_can_approve_community_requests(community_id))
  with check (private.scope_can_approve_community_requests(community_id));

drop policy if exists "Enabled members can add approved community members" on public.community_members;
create policy "Enabled members can add approved community members"
  on public.community_members for insert to authenticated
  with check (
    auth.uid() = user_id
    or private.scope_can_approve_community_requests(community_id)
  );

revoke update on table public.join_requests from authenticated;
grant update(status, created_at) on table public.join_requests to authenticated;

drop policy if exists "Users can resubmit declined join requests" on public.join_requests;
create policy "Users can resubmit declined join requests"
  on public.join_requests for update to authenticated
  using (auth.uid() = user_id and status = 'declined')
  with check (auth.uid() = user_id and status = 'pending');

alter publication supabase_realtime add table public.join_requests;
