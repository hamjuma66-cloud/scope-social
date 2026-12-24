-- Align portal post types with the SCOPE portal composer and keep all portal
-- attachments in the private, portal-member-only storage bucket.
alter table public.scope_portal_posts
  drop constraint if exists scope_portal_posts_post_type_check;
alter table public.scope_portal_posts
  add constraint scope_portal_posts_post_type_check
  check (post_type in (
    'discussion','research','proposal','document','image','update',
    'report_proposal','picture','project','partnership','opportunity'
  ));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values(
 'scope-portal-files',
 'scope-portal-files',
 false,
 52428800,
 array[
  'image/jpeg','image/png','image/webp','application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain','text/csv'
 ]
)
on conflict(id) do update set
 public=false,
 file_size_limit=excluded.file_size_limit,
 allowed_mime_types=excluded.allowed_mime_types;
