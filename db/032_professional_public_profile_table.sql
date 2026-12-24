-- Safe, RLS-enforced public professional profile projection.
create table if not exists public.scope_professional_profiles_public (
  user_id uuid primary key references auth.users(id) on delete cascade,
  professional_headline text,
  professional_bio text,
  qualifications jsonb not null default '[]'::jsonb,
  education_history jsonb not null default '[]'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  work_experience jsonb not null default '[]'::jsonb,
  certifications jsonb not null default '[]'::jsonb,
  career_interests jsonb not null default '[]'::jsonb,
  preferred_job_titles jsonb not null default '[]'::jsonb,
  employment_status text,
  employment_type_preferences jsonb not null default '[]'::jsonb,
  preferred_locations jsonb not null default '[]'::jsonb,
  open_to_remote_work boolean not null default false,
  portfolio_url text,
  professional_website text,
  profile_visibility text not null default 'private',
  available_for_recruitment boolean not null default false,
  allow_employer_contact boolean not null default false,
  allow_recruiter_cv_access boolean not null default false,
  cv_visibility text not null default 'private',
  contact_visibility text not null default 'private',
  updated_at timestamptz not null default now()
);

alter table public.scope_professional_profiles_public enable row level security;
revoke all on public.scope_professional_profiles_public from anon, authenticated;
grant select on public.scope_professional_profiles_public to authenticated;

drop policy if exists scope_professional_profiles_public_read on public.scope_professional_profiles_public;
create policy scope_professional_profiles_public_read
on public.scope_professional_profiles_public for select to authenticated
using (profile_visibility in ('public','members_only'));

create index if not exists scope_professional_profiles_public_recruitment_idx
on public.scope_professional_profiles_public (available_for_recruitment)
where available_for_recruitment = true;

create or replace function private.sync_scope_professional_profiles_public()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.scope_professional_profiles_public where user_id = old.user_id;
    return old;
  end if;

  if new.profile_visibility in ('public','members_only') then
    insert into public.scope_professional_profiles_public (
      user_id, professional_headline, professional_bio, qualifications,
      education_history, skills, work_experience, certifications,
      career_interests, preferred_job_titles, employment_status,
      employment_type_preferences, preferred_locations, open_to_remote_work,
      portfolio_url, professional_website, profile_visibility,
      available_for_recruitment, allow_employer_contact,
      allow_recruiter_cv_access, cv_visibility, contact_visibility, updated_at
    ) values (
      new.user_id, new.professional_headline, new.professional_bio, coalesce(new.qualifications,'[]'::jsonb),
      coalesce(new.education_history,'[]'::jsonb), coalesce(new.skills,'[]'::jsonb),
      coalesce(new.work_experience,'[]'::jsonb), coalesce(new.certifications,'[]'::jsonb),
      coalesce(new.career_interests,'[]'::jsonb), coalesce(new.preferred_job_titles,'[]'::jsonb),
      new.employment_status, coalesce(new.employment_type_preferences,'[]'::jsonb),
      coalesce(new.preferred_locations,'[]'::jsonb), coalesce(new.open_to_remote_work,false),
      new.portfolio_url, new.professional_website, new.profile_visibility,
      coalesce(new.available_for_recruitment,false), coalesce(new.allow_employer_contact,false),
      coalesce(new.allow_recruiter_cv_access,false), coalesce(new.cv_visibility,'private'),
      coalesce(new.contact_visibility,'private'), coalesce(new.updated_at,now())
    )
    on conflict (user_id) do update set
      professional_headline=excluded.professional_headline,
      professional_bio=excluded.professional_bio,
      qualifications=excluded.qualifications,
      education_history=excluded.education_history,
      skills=excluded.skills,
      work_experience=excluded.work_experience,
      certifications=excluded.certifications,
      career_interests=excluded.career_interests,
      preferred_job_titles=excluded.preferred_job_titles,
      employment_status=excluded.employment_status,
      employment_type_preferences=excluded.employment_type_preferences,
      preferred_locations=excluded.preferred_locations,
      open_to_remote_work=excluded.open_to_remote_work,
      portfolio_url=excluded.portfolio_url,
      professional_website=excluded.professional_website,
      profile_visibility=excluded.profile_visibility,
      available_for_recruitment=excluded.available_for_recruitment,
      allow_employer_contact=excluded.allow_employer_contact,
      allow_recruiter_cv_access=excluded.allow_recruiter_cv_access,
      cv_visibility=excluded.cv_visibility,
      contact_visibility=excluded.contact_visibility,
      updated_at=excluded.updated_at;
  else
    delete from public.scope_professional_profiles_public where user_id = new.user_id;
  end if;
  return new;
end;
$$;

revoke all on function private.sync_scope_professional_profiles_public() from public, anon, authenticated;

drop trigger if exists scope_professional_profiles_public_sync on public.scope_professional_profiles;
create trigger scope_professional_profiles_public_sync
after insert or update or delete on public.scope_professional_profiles
for each row execute function private.sync_scope_professional_profiles_public();

insert into public.scope_professional_profiles_public (
  user_id, professional_headline, professional_bio, qualifications, education_history,
  skills, work_experience, certifications, career_interests, preferred_job_titles,
  employment_status, employment_type_preferences, preferred_locations, open_to_remote_work,
  portfolio_url, professional_website, profile_visibility, available_for_recruitment,
  allow_employer_contact, allow_recruiter_cv_access, cv_visibility, contact_visibility, updated_at
)
select
  user_id, professional_headline, professional_bio, coalesce(qualifications,'[]'::jsonb),
  coalesce(education_history,'[]'::jsonb), coalesce(skills,'[]'::jsonb),
  coalesce(work_experience,'[]'::jsonb), coalesce(certifications,'[]'::jsonb),
  coalesce(career_interests,'[]'::jsonb), coalesce(preferred_job_titles,'[]'::jsonb),
  employment_status, coalesce(employment_type_preferences,'[]'::jsonb),
  coalesce(preferred_locations,'[]'::jsonb), coalesce(open_to_remote_work,false),
  portfolio_url, professional_website, profile_visibility,
  coalesce(available_for_recruitment,false), coalesce(allow_employer_contact,false),
  coalesce(allow_recruiter_cv_access,false), coalesce(cv_visibility,'private'),
  coalesce(contact_visibility,'private'), coalesce(updated_at,now())
from public.scope_professional_profiles
where profile_visibility in ('public','members_only')
on conflict (user_id) do update set
  professional_headline=excluded.professional_headline,
  professional_bio=excluded.professional_bio,
  qualifications=excluded.qualifications,
  education_history=excluded.education_history,
  skills=excluded.skills,
  work_experience=excluded.work_experience,
  certifications=excluded.certifications,
  career_interests=excluded.career_interests,
  preferred_job_titles=excluded.preferred_job_titles,
  employment_status=excluded.employment_status,
  employment_type_preferences=excluded.employment_type_preferences,
  preferred_locations=excluded.preferred_locations,
  open_to_remote_work=excluded.open_to_remote_work,
  portfolio_url=excluded.portfolio_url,
  professional_website=excluded.professional_website,
  profile_visibility=excluded.profile_visibility,
  available_for_recruitment=excluded.available_for_recruitment,
  allow_employer_contact=excluded.allow_employer_contact,
  allow_recruiter_cv_access=excluded.allow_recruiter_cv_access,
  cv_visibility=excluded.cv_visibility,
  contact_visibility=excluded.contact_visibility,
  updated_at=excluded.updated_at;

drop policy if exists scope_professional_cv_read on storage.objects;
create policy scope_professional_cv_read
on storage.objects for select to authenticated
using (
  bucket_id = 'scope-professional-documents'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (
      select 1 from public.scope_professional_profiles_public p
      where p.user_id::text = (storage.foldername(name))[1]
        and p.cv_visibility = 'public'
        and p.profile_visibility in ('public','members_only')
    )
    or exists (
      select 1
      from public.scope_professional_profiles_public p
      join public.scope_professional_access_requests ar on ar.candidate_id = p.user_id
      where p.user_id::text = (storage.foldername(name))[1]
        and p.cv_visibility = 'recruiters_only'
        and p.allow_recruiter_cv_access = true
        and ar.recruiter_id = (select auth.uid())
        and ar.request_status = 'approved'
        and (ar.expires_at is null or ar.expires_at > now())
    )
  )
);

drop policy if exists scope_professional_access_request_restrict_insert on public.scope_professional_access_requests;
create policy scope_professional_access_request_restrict_insert
on public.scope_professional_access_requests as restrictive for insert to authenticated
with check (
  recruiter_id = (select auth.uid())
  and candidate_id <> (select auth.uid())
  and not private.scope_is_blocked_between(candidate_id, recruiter_id)
  and exists (
    select 1 from public.scope_professional_profiles_public p
    where p.user_id = scope_professional_access_requests.candidate_id
      and p.available_for_recruitment = true
  )
);
