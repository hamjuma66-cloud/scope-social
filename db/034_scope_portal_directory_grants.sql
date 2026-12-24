-- Portal directory RPC is for authenticated approved portal members only.
revoke all on function public.scope_portal_member_directory(uuid) from public;
revoke all on function public.scope_portal_member_directory(uuid) from anon;
grant execute on function public.scope_portal_member_directory(uuid) to authenticated;
