-- SCOPE AI moderation gate.
-- Apply only when the Worker moderation route and scope-moderate-content Edge
-- Function are deployed and the client calls them after creating content.

alter table public.posts drop constraint if exists posts_moderation_status_check;
alter table public.posts add constraint posts_moderation_status_check
  check (moderation_status in ('pending_ai_scan','visible','under_review','removed'));
alter table public.posts alter column moderation_status set default 'pending_ai_scan';

alter table public.post_comments drop constraint if exists post_comments_moderation_status_check;
alter table public.post_comments add constraint post_comments_moderation_status_check
  check (moderation_status in ('pending_ai_scan','visible','under_review','removed'));
alter table public.post_comments alter column moderation_status set default 'pending_ai_scan';

alter table public.scope_blog_posts drop constraint if exists scope_blog_posts_moderation_status_check;
alter table public.scope_blog_posts add constraint scope_blog_posts_moderation_status_check
  check (moderation_status in ('pending_ai_scan','visible','under_review','removed'));
alter table public.scope_blog_posts alter column moderation_status set default 'pending_ai_scan';

create or replace function public.scope_gate_ai_moderation()
returns trigger language plpgsql set search_path=pg_catalog,public as $$
declare v_content_changed boolean:=false;
begin
  if tg_op='INSERT' then
    new.moderation_status:='pending_ai_scan';
    return new;
  end if;
  if tg_table_name='posts' then
    v_content_changed := new.content is distinct from old.content or new.image_url is distinct from old.image_url;
  elsif tg_table_name='post_comments' then
    v_content_changed := new.content is distinct from old.content;
  elsif tg_table_name='scope_blog_posts' then
    v_content_changed := new.title is distinct from old.title or new.body is distinct from old.body;
  end if;
  if v_content_changed then
    new.moderation_status:='pending_ai_scan';
  elsif new.moderation_status is distinct from old.moderation_status
     and auth.role()<>'service_role'
     and not public.scope_is_owner()
     and pg_trigger_depth()<=1 then
    raise exception 'Only SCOPE moderation or the Owner Centre can change moderation status.';
  end if;
  return new;
end;
$$;

drop trigger if exists scope_posts_ai_moderation_gate on public.posts;
create trigger scope_posts_ai_moderation_gate before insert or update on public.posts
for each row execute function public.scope_gate_ai_moderation();

drop trigger if exists scope_comments_ai_moderation_gate on public.post_comments;
create trigger scope_comments_ai_moderation_gate before insert or update on public.post_comments
for each row execute function public.scope_gate_ai_moderation();

drop trigger if exists scope_blog_ai_moderation_gate on public.scope_blog_posts;
create trigger scope_blog_ai_moderation_gate before insert or update on public.scope_blog_posts
for each row execute function public.scope_gate_ai_moderation();

-- The author can see their own pending item; other members only see approved content.
drop policy if exists "Followers can view member statuses" on public.posts;
create policy "Followers can view member statuses" on public.posts for select to authenticated
using (
  auth.uid()=user_id
  or (
    moderation_status='visible'
    and (
      (public.scope_is_following(user_id) and not private.scope_is_platform_owner(posts.user_id))
      or exists(select 1 from public.scope_pages pg where pg.id=posts.page_id and pg.visibility='public')
    )
  )
);

drop policy if exists comments_public_read on public.post_comments;
create policy comments_public_read on public.post_comments for select to authenticated
using (
  auth.uid()=user_id
  or (moderation_status='visible' and not private.scope_is_platform_owner(post_comments.user_id))
);

drop policy if exists scope_blog_posts_read_visible on public.scope_blog_posts;
create policy scope_blog_posts_read_visible on public.scope_blog_posts for select to authenticated
using (moderation_status='visible' or author_id=auth.uid() or public.scope_is_owner());

create or replace view public.scope_feed_posts with (security_invoker=true) as
select po.id,po.user_id,po.content,po.image_url,po.created_at
from public.posts po
left join public.profile_privacy pp on pp.user_id=po.user_id
where (
  auth.uid()=po.user_id
  or (po.moderation_status='visible'
      and public.scope_is_following(po.user_id)
      and coalesce(pp.show_activity,true)=true
      and not private.scope_is_platform_owner(po.user_id))
  or (po.moderation_status='visible'
      and exists(select 1 from public.scope_pages pg where pg.id=po.page_id and pg.visibility='public'))
);

-- New live sessions remain private until the first audio/video safety scan passes.
alter table public.scope_live_sessions drop constraint if exists scope_live_sessions_status_check;
alter table public.scope_live_sessions add constraint scope_live_sessions_status_check
  check(status in('pending_ai_scan','live','ended','under_review'));
alter table public.scope_live_sessions alter column status set default 'pending_ai_scan';
