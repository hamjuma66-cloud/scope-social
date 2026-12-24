-- Pin search_path for the remaining mutable-path functions.
alter function public.scope_auto_add_community_admin() set search_path = '';
alter function public.scope_new_invitation_code() set search_path = '';
alter function public.scope_respond_community_invite(uuid, boolean) set search_path = '';
alter function public.set_default_scope_invitation_code() set search_path = '';

alter function public.scope_can_manage_workspace(text, uuid) set search_path = public, auth, pg_temp;
alter function public.scope_confirm_referral() set search_path = public, auth, pg_temp;
alter function public.scope_is_following(uuid) set search_path = public, auth, pg_temp;
alter function public.scope_is_workspace_member(text, uuid) set search_path = public, auth, pg_temp;
alter function public.scope_is_workspace_owner(text, uuid) set search_path = public, auth, pg_temp;
alter function public.scope_mark_activity_notification_read(uuid) set search_path = public, auth, pg_temp;
alter function public.scope_mark_all_activity_notifications_read() set search_path = public, auth, pg_temp;
alter function public.scope_mark_notification_read(uuid) set search_path = public, auth, pg_temp;
alter function public.scope_unread_notification_count() set search_path = public, auth, pg_temp;

-- Trigger/event-trigger functions are not user-callable RPC endpoints.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_last_community_admin() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
revoke execute on function public.scope_auto_add_community_admin() from public, anon, authenticated;
revoke execute on function public.scope_handle_new_member() from public, anon, authenticated;
revoke execute on function public.scope_sync_profile_name() from public, anon, authenticated;
revoke execute on function public.set_default_scope_invitation_code() from public, anon, authenticated;
revoke execute on function public.scope_new_invitation_code() from public, anon, authenticated;

-- Remove unused diagnostic/test RPCs from the exposed API.
revoke execute on function public.scope_test() from public, anon, authenticated;
revoke execute on function public.scope_test_two() from public, anon, authenticated;
revoke execute on function public.scope_test_three() from public, anon, authenticated;
revoke execute on function public.scope_test_four() from public, anon, authenticated;
revoke execute on function public.scope_test_five(text) from public, anon, authenticated;
revoke execute on function public.scope_test_six(uuid) from public, anon, authenticated;

-- These are intentional signed-in RPCs; anonymous and PUBLIC execution is not needed.
revoke execute on function public.scope_can_manage_workspace(text, uuid) from public, anon;
grant execute on function public.scope_can_manage_workspace(text, uuid) to authenticated;
revoke execute on function public.scope_confirm_referral() from public, anon;
grant execute on function public.scope_confirm_referral() to authenticated;
revoke execute on function public.scope_is_following(uuid) from public, anon;
grant execute on function public.scope_is_following(uuid) to authenticated;
revoke execute on function public.scope_is_workspace_member(text, uuid) from public, anon;
grant execute on function public.scope_is_workspace_member(text, uuid) to authenticated;
revoke execute on function public.scope_is_workspace_owner(text, uuid) from public, anon;
grant execute on function public.scope_is_workspace_owner(text, uuid) to authenticated;
revoke execute on function public.scope_mark_activity_notification_read(uuid) from public, anon;
grant execute on function public.scope_mark_activity_notification_read(uuid) to authenticated;
revoke execute on function public.scope_mark_all_activity_notifications_read() from public, anon;
grant execute on function public.scope_mark_all_activity_notifications_read() to authenticated;
revoke execute on function public.scope_mark_notification_read(uuid) from public, anon;
grant execute on function public.scope_mark_notification_read(uuid) to authenticated;
revoke execute on function public.scope_respond_community_invite(uuid, boolean) from public, anon;
grant execute on function public.scope_respond_community_invite(uuid, boolean) to authenticated;
revoke execute on function public.scope_unread_notification_count() from public, anon;
grant execute on function public.scope_unread_notification_count() to authenticated;
