-- SCOPE professional profile visibility and private CV access
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'scope-professional-documents',
  'scope-professional-documents',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create or replace view public.scope_professional_profiles_visible
with (security_barrier = true) as
select
  p.user_id,
  p.professional_headline,
  p.professional_bio,
  p.qualifications,
  p.education_history,
  p.skills,
  p.work_experience,
  p.certifications,
  p.career_interests,
  p.preferred_job_titles,
  p.employment_status,
  p.employment_type_preferences,
  p.preferred_locations,
  p.open_to_remote_work,
  p.portfolio_url,
  p.professional_website,
  p.profile_visibility,
  p.available_for_recruitment,
  p.allow_employer_contact,
  p.allow_recruiter_cv_access,
  p.cv_visibility,
  p.contact_visibility,
  case
    when p.user_id = auth.uid()
      or (p.profile_visibility in ('public','members_only') and p.cv_visibility = 'public')
      or (
        p.allow_recruiter_cv_access = true
        and p.cv_visibility = 'recruiters_only'
        and exists (
          select 1 from public.scope_professional_access_requests ar
          where ar.candidate_id = p.user_id
            and ar.recruiter_id = auth.uid()
            and ar.request_status = 'approved'
            and (ar.expires_at is null or ar.expires_at > now())
        )
      )
    then p.cv_storage_path else null
  end as cv_storage_path,
  case
    when p.user_id = auth.uid()
      or (p.profile_visibility in ('public','members_only') and p.cv_visibility = 'public')
      or (
        p.allow_recruiter_cv_access = true
        and p.cv_visibility = 'recruiters_only'
        and exists (
          select 1 from public.scope_professional_access_requests ar
          where ar.candidate_id = p.user_id
            and ar.recruiter_id = auth.uid()
            and ar.request_status = 'approved'
            and (ar.expires_at is null or ar.expires_at > now())
        )
      )
    then p.cv_file_name else null
  end as cv_file_name,
  p.updated_at
from public.scope_professional_profiles p
where p.user_id = auth.uid()
   or p.profile_visibility in ('public','members_only');

revoke all on public.scope_professional_profiles_visible from public, anon;
grant select on public.scope_professional_profiles_visible to authenticated;

drop policy if exists scope_professional_cv_upload on storage.objects;
create policy scope_professional_cv_upload
on storage.objects for insert to authenticated
with check (
  bucket_id = 'scope-professional-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists scope_professional_cv_read on storage.objects;
create policy scope_professional_cv_read
on storage.objects for select to authenticated
using (
  bucket_id = 'scope-professional-documents'
  and exists (
    select 1 from public.scope_professional_profiles_visible p
    where p.cv_storage_path = storage.objects.name
  )
);

drop policy if exists scope_professional_cv_update on storage.objects;
create policy scope_professional_cv_update
on storage.objects for update to authenticated
using (
  bucket_id = 'scope-professional-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'scope-professional-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists scope_professional_cv_delete on storage.objects;
create policy scope_professional_cv_delete
on storage.objects for delete to authenticated
using (
  bucket_id = 'scope-professional-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists scope_professional_access_request_restrict_insert on public.scope_professional_access_requests;
create policy scope_professional_access_request_restrict_insert
on public.scope_professional_access_requests as restrictive for insert to authenticated
with check (
  recruiter_id = (select auth.uid())
  and candidate_id <> (select auth.uid())
  and not private.scope_is_blocked_between(candidate_id, recruiter_id)
  and exists (
    select 1 from public.scope_professional_profiles_visible p
    where p.user_id = scope_professional_access_requests.candidate_id
      and p.available_for_recruitment = true
  )
);

drop policy if exists scope_professional_access_request_restrict_update on public.scope_professional_access_requests;
create policy scope_professional_access_request_restrict_update
on public.scope_professional_access_requests as restrictive for update to authenticated
using (
  candidate_id = (select auth.uid())
  or recruiter_id = (select auth.uid())
)
with check (
  candidate_id = (select auth.uid())
  or (
    recruiter_id = (select auth.uid())
    and request_status = 'pending'
  )
);
