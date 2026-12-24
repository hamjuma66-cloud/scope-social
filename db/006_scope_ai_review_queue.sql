-- Queue all newly-created user content for AI scanning. The Edge Function
-- marks an item approved only after Workers AI returns a safe result.
create or replace function public.scope_queue_new_content_for_ai_review()
returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
declare v_type text; v_id text;
begin
  if tg_table_name='posts' then v_type:='post'; v_id:=new.id::text;
  elsif tg_table_name='post_comments' then v_type:='comment'; v_id:=new.id::text;
  elsif tg_table_name='scope_blog_posts' then v_type:='blog'; v_id:=new.id::text;
  elsif tg_table_name='scope_live_sessions' then v_type:='live'; v_id:=new.live_key;
  else return new;
  end if;
  insert into public.scope_moderation_review_queue(content_type,content_id,report_count,status,updated_at)
  values(v_type,v_id,0,'pending',now())
  on conflict(content_type,content_id) do update set status='pending',updated_at=now();
  return new;
end;
$$;
revoke all on function public.scope_queue_new_content_for_ai_review() from public,anon,authenticated;

drop trigger if exists scope_posts_ai_review_queue on public.posts;
create trigger scope_posts_ai_review_queue after insert or update of content,image_url on public.posts
for each row execute function public.scope_queue_new_content_for_ai_review();
drop trigger if exists scope_comments_ai_review_queue on public.post_comments;
create trigger scope_comments_ai_review_queue after insert or update of content on public.post_comments
for each row execute function public.scope_queue_new_content_for_ai_review();
drop trigger if exists scope_blog_ai_review_queue on public.scope_blog_posts;
create trigger scope_blog_ai_review_queue after insert or update of title,body on public.scope_blog_posts
for each row execute function public.scope_queue_new_content_for_ai_review();
drop trigger if exists scope_live_ai_review_queue on public.scope_live_sessions;
create trigger scope_live_ai_review_queue after insert on public.scope_live_sessions
for each row execute function public.scope_queue_new_content_for_ai_review();
