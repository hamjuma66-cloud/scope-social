-- Service-role-only account deletion. Preserve platform-owner account until
-- Owner Centre ownership has been transferred.
create or replace function public.scope_delete_user_account(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public,auth as $$
declare v record;
begin
 if auth.role()<>'service_role' then raise exception 'Service role required.';end if;
 if p_user_id is null then raise exception 'User ID is required.';end if;
 if private.scope_is_platform_owner(p_user_id) then raise exception 'Transfer Owner Centre ownership before deleting this administrator account.';end if;
 delete from public.scope_moderation_review_queue q where(q.content_type='post' and q.content_id in(select id::text from public.posts where user_id=p_user_id))or(q.content_type='comment' and q.content_id in(select id::text from public.post_comments where user_id=p_user_id))or(q.content_type='blog' and q.content_id in(select id::text from public.scope_blog_posts where author_id=p_user_id))or(q.content_type='live' and q.content_id in(select live_key from public.scope_live_sessions where host_id=p_user_id))or(q.content_type='profile' and q.content_id=p_user_id::text);
 delete from public.scope_content_reports r where r.reporter_id=p_user_id or(r.content_type in('post','picture') and r.content_id in(select id::text from public.posts where user_id=p_user_id))or(r.content_type='comment' and r.content_id in(select id::text from public.post_comments where user_id=p_user_id))or(r.content_type='blog' and r.content_id in(select id::text from public.scope_blog_posts where author_id=p_user_id))or(r.content_type='live' and r.content_id in(select live_key from public.scope_live_sessions where host_id=p_user_id))or(r.content_type='profile' and r.content_id=p_user_id::text);
 delete from public.scope_pages where owner_id=p_user_id;
 for v in select c.conrelid::regclass as table_name,a.attname as column_name from pg_constraint c join pg_class t on t.oid=c.conrelid join pg_namespace n on n.oid=t.relnamespace join pg_attribute a on a.attrelid=c.conrelid and a.attnum=any(c.conkey) where c.contype='f' and c.confrelid='auth.users'::regclass and c.confdeltype in('a','r') and n.nspname='public'
 loop execute format('delete from %s where %I=$1',v.table_name,v.column_name) using p_user_id;end loop;
 delete from auth.users where id=p_user_id;
 if not found then raise exception 'Account not found or already deleted.';end if;
 return jsonb_build_object('deleted',true);
end;$$;
revoke all on function public.scope_delete_user_account(uuid) from public,anon,authenticated;
grant execute on function public.scope_delete_user_account(uuid) to service_role;
