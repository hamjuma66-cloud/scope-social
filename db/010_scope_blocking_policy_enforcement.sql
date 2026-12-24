-- Enforce persistent member blocks across public profiles, feed, DMs,
-- comments, follows, professional links and Duo Live.
create or replace function private.scope_is_blocked_between(p_a uuid,p_b uuid)
returns boolean language sql stable security definer set search_path=pg_catalog,public
as $$ select exists(select 1 from public.scope_user_blocks b where (b.blocker_id=p_a and b.blocked_user_id=p_b) or (b.blocker_id=p_b and b.blocked_user_id=p_a)); $$;
revoke all on function private.scope_is_blocked_between(uuid,uuid) from public,anon;
grant execute on function private.scope_is_blocked_between(uuid,uuid) to authenticated;

create or replace function public.scope_cleanup_blocked_relationships()
returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 delete from public.follows where (follower_id=new.blocker_id and following_id=new.blocked_user_id) or (follower_id=new.blocked_user_id and following_id=new.blocker_id);
 delete from public.scope_professional_connections where (requester_id=new.blocker_id and recipient_id=new.blocked_user_id) or (requester_id=new.blocked_user_id and recipient_id=new.blocker_id);
 update public.scope_live_duel_queue set status='cancelled',updated_at=now() where user_id in(new.blocker_id,new.blocked_user_id) and status='waiting';
 update public.scope_live_duels set status='ended',ended_at=now(),updated_at=now() where ((host_id=new.blocker_id and guest_id=new.blocked_user_id) or (host_id=new.blocked_user_id and guest_id=new.blocker_id)) and status in('invited','accepted','live');
 update public.scope_live_sessions ls set status='ended',ended_at=now() where ls.live_key like 'duo-%' and ls.status in('pending_ai_scan','live','under_review') and exists(select 1 from public.scope_live_duels d where d.id::text=substring(ls.live_key from 5 for 36) and ((d.host_id=new.blocker_id and d.guest_id=new.blocked_user_id) or (d.host_id=new.blocked_user_id and d.guest_id=new.blocker_id)));
 return new;
end;$$;
drop trigger if exists scope_cleanup_blocked_relationships on public.scope_user_blocks;
create trigger scope_cleanup_blocked_relationships after insert on public.scope_user_blocks for each row execute function public.scope_cleanup_blocked_relationships();

drop policy if exists "Members can view public and members_only profiles" on public.profiles;
create policy "Members can view public and members_only profiles" on public.profiles for select to authenticated
using(auth.uid()=id or (not private.scope_is_platform_owner(profiles.id) and not coalesce(profiles.is_temporarily_hidden,false) and not private.scope_is_blocked_between(auth.uid(),profiles.id) and (exists(select 1 from public.profile_privacy pp where pp.user_id=profiles.id and pp.profile_visibility in('public','members_only')) or not exists(select 1 from public.profile_privacy pp where pp.user_id=profiles.id))));

drop policy if exists follows_select on public.follows;
create policy follows_select on public.follows for select to authenticated
using(not private.scope_is_platform_owner(follows.follower_id) and not private.scope_is_platform_owner(follows.following_id) and not private.scope_is_blocked_between(follows.follower_id,follows.following_id) and not private.scope_is_blocked_between(auth.uid(),follows.follower_id) and not private.scope_is_blocked_between(auth.uid(),follows.following_id));

drop policy if exists direct_messages_read_participants on public.direct_messages;
create policy direct_messages_read_participants on public.direct_messages for select to authenticated using((auth.uid()=sender_id or auth.uid()=recipient_id) and not private.scope_is_blocked_between(sender_id,recipient_id));
drop policy if exists direct_messages_send_as_self on public.direct_messages;
create policy direct_messages_send_as_self on public.direct_messages for insert to authenticated with check(auth.uid()=sender_id and sender_id<>recipient_id and not private.scope_is_blocked_between(sender_id,recipient_id));

drop policy if exists comments_user_insert on public.post_comments;
create policy comments_user_insert on public.post_comments for insert to authenticated with check(auth.uid()=user_id and not exists(select 1 from public.posts p where p.id=post_comments.post_id and private.scope_is_blocked_between(p.user_id,post_comments.user_id)));
drop policy if exists comments_public_read on public.post_comments;
create policy comments_public_read on public.post_comments for select to authenticated using((auth.uid()=user_id or moderation_status='visible') and not private.scope_is_platform_owner(post_comments.user_id) and not private.scope_is_blocked_between(auth.uid(),post_comments.user_id) and not exists(select 1 from public.posts p where p.id=post_comments.post_id and private.scope_is_blocked_between(p.user_id,post_comments.user_id)));

drop policy if exists "Followers can view member statuses" on public.posts;
create policy "Followers can view member statuses" on public.posts for select to authenticated
using(auth.uid()=user_id or (moderation_status='visible' and ((posts.page_id is not null and exists(select 1 from public.scope_pages pg where pg.id=posts.page_id and pg.visibility='public')) or (posts.page_id is null and not private.scope_is_blocked_between(auth.uid(),posts.user_id) and public.scope_is_following(posts.user_id) and not private.scope_is_platform_owner(posts.user_id)))));

drop policy if exists scope_professional_connections_create_requester on public.scope_professional_connections;
create policy scope_professional_connections_create_requester on public.scope_professional_connections for insert to authenticated with check(auth.uid()=requester_id and requester_id<>recipient_id and not private.scope_is_blocked_between(requester_id,recipient_id));

drop policy if exists scope_live_duels_create_as_host on public.scope_live_duels;
create policy scope_live_duels_create_as_host on public.scope_live_duels for insert to authenticated with check(host_id=auth.uid() and host_id<>guest_id and not private.scope_is_blocked_between(host_id,guest_id));
drop policy if exists scope_live_duels_read_participants_or_live on public.scope_live_duels;
create policy scope_live_duels_read_participants_or_live on public.scope_live_duels for select to authenticated using((host_id=auth.uid() or guest_id=auth.uid() or status='live') and not private.scope_is_blocked_between(auth.uid(),host_id) and not private.scope_is_blocked_between(auth.uid(),guest_id));

drop policy if exists scope_live_duel_signals_insert_participant on public.scope_live_duel_signals;
create policy scope_live_duel_signals_insert_participant on public.scope_live_duel_signals for insert to authenticated with check(sender_id=auth.uid() and recipient_id<>auth.uid() and not private.scope_is_blocked_between(sender_id,recipient_id) and exists(select 1 from public.scope_live_duels d where d.id=scope_live_duel_signals.duel_id and d.status in('invited','accepted','live') and ((d.host_id=auth.uid() and d.guest_id=scope_live_duel_signals.recipient_id) or (d.guest_id=auth.uid() and d.host_id=scope_live_duel_signals.recipient_id))));
drop policy if exists scope_live_duel_signals_read_participants on public.scope_live_duel_signals;
create policy scope_live_duel_signals_read_participants on public.scope_live_duel_signals for select to authenticated using((sender_id=auth.uid() or recipient_id=auth.uid()) and not private.scope_is_blocked_between(sender_id,recipient_id));

drop policy if exists scope_live_duel_events_insert_live on public.scope_live_duel_events;
create policy scope_live_duel_events_insert_live on public.scope_live_duel_events for insert to authenticated with check(actor_id=auth.uid() and exists(select 1 from public.scope_live_duels d where d.id=scope_live_duel_events.duel_id and d.status='live' and not private.scope_is_blocked_between(auth.uid(),d.host_id) and not private.scope_is_blocked_between(auth.uid(),d.guest_id)));
drop policy if exists scope_live_duel_events_read_live on public.scope_live_duel_events;
create policy scope_live_duel_events_read_live on public.scope_live_duel_events for select to authenticated using(exists(select 1 from public.scope_live_duels d where d.id=scope_live_duel_events.duel_id and (d.status='live' or d.host_id=auth.uid() or d.guest_id=auth.uid()) and not private.scope_is_blocked_between(auth.uid(),d.host_id) and not private.scope_is_blocked_between(auth.uid(),d.guest_id)));

create or replace view public.scope_member_directory with (security_invoker=true) as
select p.id,p.display_name,p.username,p.bio,p.avatar_url,p.location,p.occupation
from public.profiles p left join public.profile_privacy pp on pp.user_id=p.id
where auth.uid() is not null and (auth.uid()=p.id or (coalesce(pp.profile_visibility,'members_only')<>'private' and not coalesce(p.is_temporarily_hidden,false) and not private.scope_is_platform_owner(p.id) and not private.scope_is_blocked_between(auth.uid(),p.id)));

create or replace view public.scope_feed_posts with (security_invoker=true) as
select po.id,po.user_id,po.content,po.image_url,po.created_at,po.page_id
from public.posts po left join public.profile_privacy pp on pp.user_id=po.user_id
where auth.uid()=po.user_id or (po.moderation_status='visible' and ((po.page_id is not null and exists(select 1 from public.scope_pages pg where pg.id=po.page_id and pg.visibility='public')) or (po.page_id is null and public.scope_is_following(po.user_id) and coalesce(pp.show_activity,true)=true and not private.scope_is_platform_owner(po.user_id) and not private.scope_is_blocked_between(auth.uid(),po.user_id))));
