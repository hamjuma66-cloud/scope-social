-- SCOPE Portal privacy hardening.
-- Verification rows contain private email, ID fragments and identity-evidence paths.
-- Approved portal members must not be able to read other members' verification rows.

drop policy if exists scope_portal_memberships_read on public.scope_portal_memberships;
create policy scope_portal_memberships_read
  on public.scope_portal_memberships
  for select to authenticated
  using (user_id=(select auth.uid()) or public.scope_is_owner());

drop policy if exists scope_portal_memberships_leave on public.scope_portal_memberships;
create policy scope_portal_memberships_leave
  on public.scope_portal_memberships
  for delete to authenticated
  using (user_id=(select auth.uid()) and verification_status in ('approved','rejected'));

create index if not exists scope_portal_memberships_user_portal_idx
  on public.scope_portal_memberships(user_id,portal_id);
create index if not exists scope_portal_memberships_portal_status_idx
  on public.scope_portal_memberships(portal_id,verification_status);
create index if not exists scope_portal_posts_portal_created_idx
  on public.scope_portal_posts(portal_id,created_at desc);
create index if not exists scope_portal_comments_post_created_idx
  on public.scope_portal_post_comments(post_id,created_at);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('scope-portal-verification','scope-portal-verification',false,10485760,
 array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists scope_portal_verification_upload_own on storage.objects;
create policy scope_portal_verification_upload_own
  on storage.objects for insert to authenticated
  with check(bucket_id='scope-portal-verification' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists scope_portal_verification_read_private on storage.objects;
drop policy if exists scope_portal_verification_read_own_or_owner on storage.objects;
create policy scope_portal_verification_read_own_or_owner
  on storage.objects for select to authenticated
  using(bucket_id='scope-portal-verification' and ((storage.foldername(name))[1]=(select auth.uid())::text or public.scope_is_owner()));

drop policy if exists scope_portal_verification_update_own on storage.objects;
create policy scope_portal_verification_update_own
  on storage.objects for update to authenticated
  using(bucket_id='scope-portal-verification' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check(bucket_id='scope-portal-verification' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists scope_portal_verification_delete_own on storage.objects;
drop policy if exists scope_portal_verification_delete_own_or_owner on storage.objects;
create policy scope_portal_verification_delete_own_or_owner
  on storage.objects for delete to authenticated
  using(bucket_id='scope-portal-verification' and ((storage.foldername(name))[1]=(select auth.uid())::text or public.scope_is_owner()));

comment on table public.scope_portal_memberships is
  'Portal membership and manual identity verification state. Verification evidence is private; only the member and SCOPE owner reviewers can access it.';
comment on table public.scope_portal_posts is
  'Posts visible only to approved members of the selected profession/course portal.';
