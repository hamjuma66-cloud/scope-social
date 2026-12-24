-- When three distinct members report a Duo participant's live session,
-- temporarily hold that stream and end the shared duel.
create or replace function public.scope_apply_report_threshold()
returns trigger language plpgsql security definer
set search_path=pg_catalog,public
as $$
declare v_count integer; v_duel_id uuid;
begin
 select count(distinct reporter_id) into v_count from public.scope_content_reports where content_type=new.content_type and content_id=new.content_id;
 if v_count>=3 then
  insert into public.scope_moderation_review_queue(content_type,content_id,report_count,status,updated_at)
  values(new.content_type,new.content_id,v_count,'pending',now())
  on conflict(content_type,content_id) do update set report_count=excluded.report_count,updated_at=now();
  if new.content_type in('post','picture') then update public.posts set moderation_status='under_review',moderation_report_count=v_count where id::text=new.content_id;
  elsif new.content_type='comment' then update public.post_comments set moderation_status='under_review' where id::text=new.content_id;
  elsif new.content_type='profile' then update public.profiles set is_temporarily_hidden=true where id::text=new.content_id;
  elsif new.content_type='live' then
   update public.scope_live_sessions set status='under_review' where live_key=new.content_id;
   if left(new.content_id,4)='duo-' then begin v_duel_id:=substring(new.content_id from 5 for 36)::uuid;update public.scope_live_duels set status='ended',ended_at=now(),updated_at=now() where id=v_duel_id;exception when others then null;end;end if;
  elsif new.content_type='blog' then update public.scope_blog_posts set moderation_status='under_review' where id::text=new.content_id;
  end if;
 end if;
 return new;
end;$$;
revoke all on function public.scope_apply_report_threshold() from public,anon,authenticated;
