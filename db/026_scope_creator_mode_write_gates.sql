create or replace function private.scope_is_creator_mode_enabled(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists(select 1 from public.profiles p where p.id=p_user_id and p.creator_mode_enabled=true);
$$;
revoke all on function private.scope_is_creator_mode_enabled(uuid) from public,anon;
grant execute on function private.scope_is_creator_mode_enabled(uuid) to authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'scope_creator_drafts','scope_creator_scheduled_posts','scope_creator_media_assets',
    'scope_creator_collections','scope_creator_collection_items','scope_creator_series',
    'scope_creator_series_episodes','scope_creator_collaborations','scope_creator_challenge_entries',
    'scope_creator_mentions','scope_creator_post_hashtags'
  ] loop
    execute format('drop policy if exists creator_mode_gate_insert on public.%I',t);
    execute format('drop policy if exists creator_mode_gate_update on public.%I',t);
    execute format('drop policy if exists creator_mode_gate_delete on public.%I',t);
    execute format('create policy creator_mode_gate_insert on public.%I as restrictive for insert to authenticated with check (private.scope_is_creator_mode_enabled(auth.uid()))',t);
    execute format('create policy creator_mode_gate_update on public.%I as restrictive for update to authenticated using (private.scope_is_creator_mode_enabled(auth.uid())) with check (private.scope_is_creator_mode_enabled(auth.uid()))',t);
    execute format('create policy creator_mode_gate_delete on public.%I as restrictive for delete to authenticated using (private.scope_is_creator_mode_enabled(auth.uid()))',t);
  end loop;
end $$;

drop policy if exists creator_payout_eligibility_gate on public.scope_creator_payout_requests;
create policy creator_payout_eligibility_gate
on public.scope_creator_payout_requests as restrictive
for insert to authenticated
with check (
  creator_id=auth.uid()
  and private.scope_is_creator_mode_enabled(auth.uid())
  and public.scope_creator_follower_count()>=5000
);