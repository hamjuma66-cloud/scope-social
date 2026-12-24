-- Safe, portal-scoped member directory. Never returns verification email,
-- student-ID fragments, identity-document paths or face-capture paths.
create or replace function public.scope_portal_member_directory(p_portal_id uuid)
returns table(
 user_id uuid,
 display_name text,
 username text,
 avatar_url text,
 country text,
 institution text,
 course text,
 profession text,
 organization_name text,
 member_role text,
 joined_at timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
 select
  m.user_id,
  coalesce(
   nullif(to_jsonb(pr)->>'display_name',''),
   nullif(to_jsonb(pr)->>'full_name',''),
   nullif(to_jsonb(pr)->>'username',''),
   'SCOPE member'
  ) as display_name,
  nullif(to_jsonb(pr)->>'username','') as username,
  coalesce(
   nullif(to_jsonb(pr)->>'avatar_url',''),
   nullif(to_jsonb(pr)->>'profile_image_url','')
  ) as avatar_url,
  m.country,
  m.institution,
  m.course,
  m.profession,
  m.organization_name,
  m.member_role,
  m.created_at as joined_at
 from public.scope_portal_memberships m
 left join public.profiles pr on pr.id=m.user_id
 where m.portal_id=p_portal_id
   and m.verification_status='approved'
   and (
     public.scope_is_owner()
     or exists (
       select 1
       from public.scope_portal_memberships mine
       where mine.portal_id=p_portal_id
         and mine.user_id=auth.uid()
         and mine.verification_status='approved'
     )
   )
 order by m.created_at desc;
$function$;

revoke all on function public.scope_portal_member_directory(uuid) from public;
grant execute on function public.scope_portal_member_directory(uuid) to authenticated;

comment on function public.scope_portal_member_directory(uuid) is
 'Returns only safe directory fields for approved members of a portal to other approved members of that same portal. Never exposes identity verification evidence.';
