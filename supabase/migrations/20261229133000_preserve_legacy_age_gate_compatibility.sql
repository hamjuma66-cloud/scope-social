drop policy if exists scope_age_verification_insert_own on public.scope_age_verification;
create policy scope_age_verification_insert_own
  on public.scope_age_verification
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and is_eligible = true
    and (
      (
        age_years between 14 and 120
        and is_adult = (age_years >= 18)
        and method in ('signup_age_input_self_declaration', 'existing_member_age_input_self_declaration')
      )
      or (age_years is null and is_adult = true and method = 'existing_member_self_declaration')
    )
  );

drop policy if exists scope_age_verification_update_own on public.scope_age_verification;
create policy scope_age_verification_update_own
  on public.scope_age_verification
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and is_eligible = true
    and age_years between 14 and 120
    and is_adult = (age_years >= 18)
    and method in ('signup_age_input_self_declaration', 'existing_member_age_input_self_declaration')
  );