-- Keep the hidden owner identity out of personal mood/status surfaces.
-- Owner announcements must use the separate official SCOPE Page instead.
drop policy if exists scope_owner_private_status_identity on public.scope_status_updates;
create policy scope_owner_private_status_identity on public.scope_status_updates
  as restrictive for all to authenticated
  using (not private.scope_is_platform_owner(user_id))
  with check (not private.scope_is_platform_owner(user_id));
