alter table public.community_messages enable row level security;

grant select, insert on public.community_messages to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'community_messages'
      and policyname = 'scope_community_messages_members_select'
  ) then
    create policy scope_community_messages_members_select
      on public.community_messages as permissive
      for select to authenticated
      using (
        exists (
          select 1 from public.community_members cm
          where cm.community_id = community_messages.community_id
            and cm.user_id = (select auth.uid())
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'community_messages'
      and policyname = 'scope_community_messages_members_insert'
  ) then
    create policy scope_community_messages_members_insert
      on public.community_messages as permissive
      for insert to authenticated
      with check (
        user_id = (select auth.uid())
        and exists (
          select 1 from public.community_members cm
          where cm.community_id = community_messages.community_id
            and cm.user_id = (select auth.uid())
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'community_messages'
      and policyname = 'scope_community_messages_member_boundary'
  ) then
    create policy scope_community_messages_member_boundary
      on public.community_messages as restrictive
      for select to authenticated
      using (
        exists (
          select 1 from public.community_members cm
          where cm.community_id = community_messages.community_id
            and cm.user_id = (select auth.uid())
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'community_messages'
      and policyname = 'scope_community_messages_insert_boundary'
  ) then
    create policy scope_community_messages_insert_boundary
      on public.community_messages as restrictive
      for insert to authenticated
      with check (
        user_id = (select auth.uid())
        and exists (
          select 1 from public.community_members cm
          where cm.community_id = community_messages.community_id
            and cm.user_id = (select auth.uid())
        )
      );
  end if;
end;
$$;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'community_messages'
    ) then
    alter publication supabase_realtime add table public.community_messages;
  end if;
end;
$$;
