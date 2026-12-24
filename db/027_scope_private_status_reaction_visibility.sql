-- Status reactions are private to the person who sent them and the owner of the status.
-- A member must not be able to enumerate reactions on another member's status.
drop policy if exists scope_status_update_reactions_select on public.scope_status_update_reactions;

create policy scope_status_update_reactions_select
on public.scope_status_update_reactions
for select
to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1
    from public.scope_status_updates s
    where s.id = scope_status_update_reactions.status_id
      and s.user_id = (select auth.uid())
  )
);
