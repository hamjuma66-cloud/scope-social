-- SCOPE Portals: profession/course-specific private networks with controlled verification.
create table if not exists public.scope_portals (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique,
 name text not null,
 category text not null,
 description text not null default '',
 requires_verification boolean not null default false,
 is_active boolean not null default true,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
create table if not exists public.scope_portal_memberships (
 id uuid primary key default gen_random_uuid(),
 portal_id uuid not null references public.scope_portals(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 member_role text not null default 'member' check(member_role in ('member','moderator','admin')),
 verification_status text not null default 'approved' check(verification_status in ('pending','approved','rejected')),
 country text not null,
 institution text,
 course text,
 profession text,
 organization_name text,
 verification_email text,
 student_id_last4 text,
 evidence_path text,
 face_capture_path text,
 review_note text,
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(portal_id,user_id)
);
create table if not exists public.scope_portal_posts (
 id uuid primary key default gen_random_uuid(),
 portal_id uuid not null references public.scope_portals(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete cascade,
 post_type text not null default 'discussion' check(post_type in ('discussion','research','proposal','document','image','update')),
 title text not null,
 content text not null default '',
 attachment_path text,
 attachment_name text,
 attachment_mime text,
 audience_scope text not null default 'all' check(audience_scope in ('all','national')),
 country text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.scope_portal_post_comments (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.scope_portal_posts(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 parent_id uuid references public.scope_portal_post_comments(id) on delete cascade,
 content text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.scope_portal_post_reactions (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.scope_portal_posts(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 reaction text not null default 'like',
 created_at timestamptz not null default now(),
 unique(post_id,user_id)
);
create index if not exists scope_portals_category_idx on public.scope_portals(category,name);
create index if not exists scope_portal_memberships_user_idx on public.scope_portal_memberships(user_id,verification_status);
create index if not exists scope_portal_memberships_portal_idx on public.scope_portal_memberships(portal_id,verification_status);
create index if not exists scope_portal_posts_feed_idx on public.scope_portal_posts(portal_id,created_at desc);
create index if not exists scope_portal_post_comments_idx on public.scope_portal_post_comments(post_id,created_at);
alter table public.scope_portals enable row level security;
alter table public.scope_portal_memberships enable row level security;
alter table public.scope_portal_posts enable row level security;
alter table public.scope_portal_post_comments enable row level security;
alter table public.scope_portal_post_reactions enable row level security;
grant select,insert,update on public.scope_portals to authenticated;
grant select,insert,update,delete on public.scope_portal_memberships to authenticated;
grant select,insert,update,delete on public.scope_portal_posts to authenticated;
grant select,insert,update,delete on public.scope_portal_post_comments to authenticated;
grant select,insert,delete on public.scope_portal_post_reactions to authenticated;
drop policy if exists scope_portals_read_active on public.scope_portals;
create policy scope_portals_read_active on public.scope_portals for select to authenticated using(is_active or public.scope_is_owner());
drop policy if exists scope_portals_create on public.scope_portals;
create policy scope_portals_create on public.scope_portals for insert to authenticated with check(created_by=(select auth.uid()));
drop policy if exists scope_portals_update on public.scope_portals;
create policy scope_portals_update on public.scope_portals for update to authenticated using(created_by=(select auth.uid()) or public.scope_is_owner()) with check(created_by=(select auth.uid()) or public.scope_is_owner());
drop policy if exists scope_portal_memberships_read on public.scope_portal_memberships;
create policy scope_portal_memberships_read on public.scope_portal_memberships for select to authenticated using(user_id=(select auth.uid()) or public.scope_is_owner() or exists(select 1 from public.scope_portal_memberships m where m.portal_id=scope_portal_memberships.portal_id and m.user_id=(select auth.uid()) and m.verification_status='approved'));
drop policy if exists scope_portal_memberships_join on public.scope_portal_memberships;
create policy scope_portal_memberships_join on public.scope_portal_memberships for insert to authenticated with check(
 user_id=(select auth.uid()) and exists(select 1 from public.scope_portals p where p.id=portal_id and (
  (p.requires_verification and verification_status='pending' and evidence_path is not null and face_capture_path is not null)
  or (not p.requires_verification and verification_status='approved')
 ))
);
drop policy if exists scope_portal_memberships_resubmit on public.scope_portal_memberships;
create policy scope_portal_memberships_resubmit on public.scope_portal_memberships for update to authenticated using(user_id=(select auth.uid()) and verification_status in ('pending','rejected')) with check(user_id=(select auth.uid()) and verification_status='pending');
drop policy if exists scope_portal_memberships_owner_review on public.scope_portal_memberships;
create policy scope_portal_memberships_owner_review on public.scope_portal_memberships for update to authenticated using(public.scope_is_owner()) with check(public.scope_is_owner());
drop policy if exists scope_portal_posts_read_members on public.scope_portal_posts;
create policy scope_portal_posts_read_members on public.scope_portal_posts for select to authenticated using(exists(select 1 from public.scope_portal_memberships m where m.portal_id=scope_portal_posts.portal_id and m.user_id=(select auth.uid()) and m.verification_status='approved'));
drop policy if exists scope_portal_posts_create_members on public.scope_portal_posts;
create policy scope_portal_posts_create_members on public.scope_portal_posts for insert to authenticated with check(author_id=(select auth.uid()) and exists(select 1 from public.scope_portal_memberships m where m.portal_id=scope_portal_posts.portal_id and m.user_id=(select auth.uid()) and m.verification_status='approved'));
drop policy if exists scope_portal_posts_edit_own on public.scope_portal_posts;
create policy scope_portal_posts_edit_own on public.scope_portal_posts for update to authenticated using(author_id=(select auth.uid()) or public.scope_is_owner()) with check(author_id=(select auth.uid()) or public.scope_is_owner());
drop policy if exists scope_portal_posts_delete_own on public.scope_portal_posts;
create policy scope_portal_posts_delete_own on public.scope_portal_posts for delete to authenticated using(author_id=(select auth.uid()) or public.scope_is_owner());
drop policy if exists scope_portal_comments_read_members on public.scope_portal_post_comments;
create policy scope_portal_comments_read_members on public.scope_portal_post_comments for select to authenticated using(exists(select 1 from public.scope_portal_posts p join public.scope_portal_memberships m on m.portal_id=p.portal_id where p.id=scope_portal_post_comments.post_id and m.user_id=(select auth.uid()) and m.verification_status='approved'));
drop policy if exists scope_portal_comments_write_members on public.scope_portal_post_comments;
create policy scope_portal_comments_write_members on public.scope_portal_post_comments for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.scope_portal_posts p join public.scope_portal_memberships m on m.portal_id=p.portal_id where p.id=post_id and m.user_id=(select auth.uid()) and m.verification_status='approved'));
drop policy if exists scope_portal_comments_delete_own on public.scope_portal_post_comments;
create policy scope_portal_comments_delete_own on public.scope_portal_post_comments for delete to authenticated using(user_id=(select auth.uid()) or public.scope_is_owner());
drop policy if exists scope_portal_reactions_read_members on public.scope_portal_post_reactions;
create policy scope_portal_reactions_read_members on public.scope_portal_post_reactions for select to authenticated using(exists(select 1 from public.scope_portal_posts p join public.scope_portal_memberships m on m.portal_id=p.portal_id where p.id=scope_portal_post_reactions.post_id and m.user_id=(select auth.uid()) and m.verification_status='approved'));
drop policy if exists scope_portal_reactions_write_members on public.scope_portal_post_reactions;
create policy scope_portal_reactions_write_members on public.scope_portal_post_reactions for all to authenticated using(user_id=(select auth.uid()) and exists(select 1 from public.scope_portal_posts p join public.scope_portal_memberships m on m.portal_id=p.portal_id where p.id=scope_portal_post_reactions.post_id and m.user_id=(select auth.uid()) and m.verification_status='approved')) with check(user_id=(select auth.uid()) and exists(select 1 from public.scope_portal_posts p join public.scope_portal_memberships m on m.portal_id=p.portal_id where p.id=scope_portal_post_reactions.post_id and m.user_id=(select auth.uid()) and m.verification_status='approved'));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('scope-portal-verification','scope-portal-verification',false,20971520,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do update set public=false,file_size_limit=20971520,allowed_mime_types=excluded.allowed_mime_types;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('scope-portal-files','scope-portal-files',false,52428800,array['image/jpeg','image/png','image/webp','application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'])
on conflict(id) do update set public=false,file_size_limit=52428800,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists scope_portal_verification_upload_own on storage.objects;
create policy scope_portal_verification_upload_own on storage.objects for insert to authenticated with check(bucket_id='scope-portal-verification' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists scope_portal_verification_read_private on storage.objects;
create policy scope_portal_verification_read_private on storage.objects for select to authenticated using(bucket_id='scope-portal-verification' and ((storage.foldername(name))[1]=(select auth.uid())::text or public.scope_is_owner()));
drop policy if exists scope_portal_verification_delete_own on storage.objects;
create policy scope_portal_verification_delete_own on storage.objects for delete to authenticated using(bucket_id='scope-portal-verification' and ((storage.foldername(name))[1]=(select auth.uid())::text or public.scope_is_owner()));
drop policy if exists scope_portal_files_upload_members on storage.objects;
create policy scope_portal_files_upload_members on storage.objects for insert to authenticated with check(bucket_id='scope-portal-files' and (storage.foldername(name))[1]=(select auth.uid())::text and exists(select 1 from public.scope_portal_memberships m where m.portal_id::text=(storage.foldername(name))[2] and m.user_id=(select auth.uid()) and m.verification_status='approved'));
drop policy if exists scope_portal_files_read_members on storage.objects;
create policy scope_portal_files_read_members on storage.objects for select to authenticated using(bucket_id='scope-portal-files' and (public.scope_is_owner() or exists(select 1 from public.scope_portal_memberships m where m.portal_id::text=(storage.foldername(name))[2] and m.user_id=(select auth.uid()) and m.verification_status='approved')));
drop policy if exists scope_portal_files_delete_own on storage.objects;
create policy scope_portal_files_delete_own on storage.objects for delete to authenticated using(bucket_id='scope-portal-files' and ((storage.foldername(name))[1]=(select auth.uid())::text or public.scope_is_owner()));
comment on table public.scope_portal_memberships is 'Portal membership and manual identity verification state. Required student and business evidence is private; only the member and SCOPE owner reviewers can access it.';
comment on table public.scope_portal_posts is 'Posts visible only to approved members of the selected profession/course portal.';
