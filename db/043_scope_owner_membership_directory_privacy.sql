-- Hide the owner's SCOPE membership number and invitation code from the public member directory.
drop policy if exists scope_owner_private_membership_directory on public.scope_memberships;
create policy scope_owner_private_membership_directory on public.scope_memberships
  as restrictive for select to authenticated
  using (not private.scope_is_platform_owner(user_id));

-- Referral history must not expose the owner as inviter or referred member.
drop policy if exists scope_owner_private_referral_identity on public.scope_referrals;
create policy scope_owner_private_referral_identity on public.scope_referrals
  as restrictive for all to authenticated
  using (
    not private.scope_is_platform_owner(inviter_id)
    and not private.scope_is_platform_owner(referred_user_id)
  )
  with check (
    not private.scope_is_platform_owner(inviter_id)
    and not private.scope_is_platform_owner(referred_user_id)
  );
