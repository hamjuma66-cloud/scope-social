-- Remove legacy bucket-agnostic storage policies. They accidentally exposed
-- every private bucket to public reads and allowed deletion of any public media.
-- The bucket-specific policies below remain responsible for each access boundary.
drop policy if exists "Allow public reads" on storage.objects;
drop policy if exists "Users delete own media kahp2j_0" on storage.objects;
