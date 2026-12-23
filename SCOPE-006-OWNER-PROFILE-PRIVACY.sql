-- SCOPE migration 006: keep the OWNER profile out of member-facing profile queries.
-- The OWNER can still read their own profile. OWNER permissions remain governed by
-- the existing server-side owner functions and policies.
begin;

alter table public.profiles enable row level security;

drop policy if exists "SCOPE hide owner profile from members" on public.profiles;
create policy "SCOPE hide owner profile from members"
on public.profiles
as restrictive
for select
to authenticated
using (
  id <> '9da0c700-e355-4289-890a-1002f9d93478'::uuid
  or auth.uid() = '9da0c700-e355-4289-890a-1002f9d93478'::uuid
);

-- The public RACE leaderboard must not reveal the hidden OWNER profile either.
create or replace view public.scope_race_leaderboard_visible as
select r.*
from public.scope_race_leaderboard r
left join public.profile_privacy pp on pp.user_id = r.user_id
where coalesce(pp.profile_visibility, 'members_only') <> 'private'
  and (
    r.user_id <> '9da0c700-e355-4289-890a-1002f9d93478'::uuid
    or auth.uid() = '9da0c700-e355-4289-890a-1002f9d93478'::uuid
  );

grant select on public.scope_race_leaderboard_visible to authenticated;

commit;
