-- Persistent user blocking for Google Play UGC safety. A block hides the
-- blocked account, removes follow/professional links and prevents new DMs.
create table if not exists public.scope_user_blocks(id uuid primary key default gen_random_uuid(),blocker_id uuid not null references auth.users(id) on delete cascade,blocked_user_id uuid not null references auth.users(id) on delete cascade,created_at timestamptz not null default now(),constraint scope_user_blocks_not_self check(blocker_id<>blocked_user_id),constraint scope_user_blocks_unique unique(blocker_id,blocked_user_id));
alter table public.scope_user_blocks enable row level security;
drop policy if exists scope_user_blocks_read_own on public.scope_user_blocks;
create policy scope_user_blocks_read_own on public.scope_user_blocks for select to authenticated using(blocker_id=auth.uid());
drop policy if exists scope_user_blocks_insert_own on public.scope_user_blocks;
create policy scope_user_blocks_insert_own on public.scope_user_blocks for insert to authenticated with check(blocker_id=auth.uid() and blocked_user_id<>auth.uid());
drop policy if exists scope_user_blocks_delete_own on public.scope_user_blocks;
create policy scope_user_blocks_delete_own on public.scope_user_blocks for delete to authenticated using(blocker_id=auth.uid());
grant select,insert,delete on public.scope_user_blocks to authenticated;

create or replace function public.scope_cleanup_blocked_relationships()
returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 delete from public.follows where (follower_id=new.blocker_id and following_id=new.blocked_user_id) or (follower_id=new.blocked_user_id and following_id=new.blocker_id);
 delete from public.scope_professional_connections where (requester_id=new.blocker_id and recipient_id=new.blocked_user_id) or (requester_id=new.blocked_user_id and recipient_id=new.blocker_id);
 return new;
end;$$;
revoke all on function public.scope_cleanup_blocked_relationships() from public,anon,authenticated;
drop trigger if exists scope_cleanup_blocked_relationships on public.scope_user_blocks;
create trigger scope_cleanup_blocked_relationships after insert on public.scope_user_blocks for each row execute function public.scope_cleanup_blocked_relationships();

drop policy if exists direct_messages_read_participants on public.direct_messages;
create policy direct_messages_read_participants on public.direct_messages for select to authenticated using((auth.uid()=sender_id or auth.uid()=recipient_id) and not exists(select 1 from public.scope_user_blocks b where (b.blocker_id=direct_messages.sender_id and b.blocked_user_id=direct_messages.recipient_id) or (b.blocker_id=direct_messages.recipient_id and b.blocked_user_id=direct_messages.sender_id)));
drop policy if exists direct_messages_send_as_self on public.direct_messages;
create policy direct_messages_send_as_self on public.direct_messages for insert to authenticated with check(auth.uid()=sender_id and sender_id<>recipient_id and not exists(select 1 from public.scope_user_blocks b where (b.blocker_id=direct_messages.sender_id and b.blocked_user_id=direct_messages.recipient_id) or (b.blocker_id=direct_messages.recipient_id and b.blocked_user_id=direct_messages.sender_id)));

drop policy if exists follows_insert on public.follows;
create policy follows_insert on public.follows for insert to authenticated with check(follower_id=auth.uid() and follower_id<>following_id and not exists(select 1 from public.scope_user_blocks b where (b.blocker_id=follows.follower_id and b.blocked_user_id=follows.following_id) or (b.blocker_id=follows.following_id and b.blocked_user_id=follows.follower_id)));
drop policy if exists follows_select on public.follows;
create policy follows_select on public.follows for select to authenticated using(not private.scope_is_platform_owner(follows.follower_id) and not private.scope_is_platform_owner(follows.following_id) and not exists(select 1 from public.scope_user_blocks b where (b.blocker_id=auth.uid() and b.blocked_user_id in(follows.follower_id,follows.following_id)) or (b.blocked_user_id=auth.uid() and b.blocker_id in(follows.follower_id,follows.following_id))));

drop policy if exists "Users can add own comments" on public.post_comments;
drop policy if exists comments_user_insert on public.post_comments;
create policy comments_user_insert on public.post_comments for insert to authenticated with check(auth.uid()=user_id and not exists(select 1 from public.posts p join public.scope_user_blocks b on ((b.blocker_id=p.user_id and b.blocked_user_id=post_comments.user_id) or (b.blocker_id=post_comments.user_id and b.blocked_user_id=p.user_id)) where p.id=post_comments.post_id));
drop policy if exists comments_public_read on public.post_comments;
create policy comments_public_read on public.post_comments for select to authenticated using((auth.uid()=user_id or moderation_status='visible') and not private.scope_is_platform_owner(post_comments.user_id) and not exists(select 1 from public.scope_user_blocks b where (b.blocker_id=auth.uid() and b.blocked_user_id=post_comments.user_id) or (b.blocked_user_id=auth.uid() and b.blocker_id=post_comments.user_id)) and not exists(select 1 from public.posts p join public.scope_user_blocks b on b.blocker_id=p.user_id and b.blocked_user_id=post_comments.user_id where p.id=post_comments.post_id));

drop policy if exists "Followers can view member statuses" on public.posts;
create policy "Followers can view member statuses" on public.posts for select to authenticated using(auth.uid()=user_id or (moderation_status='visible' and not exists(select 1 from public.scope_user_blocks b where (b.blocker_id=auth.uid() and b.blocked_user_id=posts.user_id) or (b.blocker_id=posts.user_id and b.blocked_user_id=auth.uid())) and ((public.scope_is_following(user_id) and not private.scope_is_platform_owner(posts.user_id)) or exists(select 1 from public.scope_pages pg where pg.id=posts.page_id and pg.visibility='public'))));

drop policy if exists scope_professional_connections_create_requester on public.scope_professional_connections;
create policy scope_professional_connections_create_requester on public.scope_professional_connections for insert to authenticated with check(auth.uid()=requester_id and requester_id<>recipient_id and not exists(select 1 from public.scope_user_blocks b where (b.blocker_id=requester_id and b.blocked_user_id=recipient_id) or (b.blocker_id=recipient_id and b.blocked_user_id=requester_id)));
