-- Do not pair blocked members in Duo, end active blocked duels, and secure
-- participant updates after a block is created.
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
drop policy if exists scope_live_duels_update_participants on public.scope_live_duels;
create policy scope_live_duels_update_participants on public.scope_live_duels for update to authenticated using((host_id=auth.uid() or guest_id=auth.uid()) and not private.scope_is_blocked_between(auth.uid(),host_id) and not private.scope_is_blocked_between(auth.uid(),guest_id)) with check((host_id=auth.uid() or guest_id=auth.uid()) and not private.scope_is_blocked_between(auth.uid(),host_id) and not private.scope_is_blocked_between(auth.uid(),guest_id));
create or replace function public.scope_join_live_duo_activity_queue(p_country text,p_opponent_country text default 'ANY',p_profession text default 'Other',p_custom_profession text default null,p_activity_type text default 'challenge')
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare v_uid uuid:=auth.uid();v_country text:=upper(left(coalesce(nullif(trim(p_country),''),'OTHER'),60));v_preferred text:=upper(left(coalesce(nullif(trim(p_opponent_country),''),'ANY'),60));v_profession text:=left(coalesce(nullif(trim(p_profession),''),'Other'),80);v_custom text:=left(nullif(trim(p_custom_profession),''),80);v_activity text:=lower(coalesce(nullif(trim(p_activity_type),''),'challenge'));v_candidate public.scope_live_duel_queue%rowtype;v_duel_id uuid;v_queue_id uuid;
begin
 if v_uid is null then raise exception 'Sign in to join the Duo queue.';end if;
 if v_activity not in('task','question_answer','debate','challenge','poll','other') then raise exception 'Choose a valid Duo activity.';end if;
 if v_country !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_country:='OTHER';end if;
 if v_preferred<>'ANY' and v_preferred !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_preferred:='ANY';end if;
 insert into public.scope_live_duel_queue(user_id,country,preferred_country,profession,custom_profession,activity_type,status,updated_at) values(v_uid,v_country,v_preferred,v_profession,v_custom,v_activity,'waiting',now()) on conflict(user_id) where status='waiting' do update set country=excluded.country,preferred_country=excluded.preferred_country,profession=excluded.profession,custom_profession=excluded.custom_profession,activity_type=excluded.activity_type,updated_at=now() returning id into v_queue_id;
 select * into v_candidate from public.scope_live_duel_queue q where q.status='waiting' and q.user_id<>v_uid and q.activity_type=v_activity and not private.scope_is_blocked_between(v_uid,q.user_id) and(v_preferred='ANY' or q.country=v_preferred)and(q.preferred_country='ANY' or q.preferred_country=v_country)and((lower(q.profession)='other' and lower(v_profession)='other' and lower(coalesce(q.custom_profession,''))=lower(coalesce(v_custom,'')))or(lower(q.profession)=lower(v_profession) and lower(v_profession)<>'other')or lower(v_profession) in('any','student')or lower(q.profession) in('any','student'))order by q.created_at for update skip locked limit 1;
 if found then insert into public.scope_live_duels(host_id,guest_id,host_country,guest_country,title,status,updated_at,activity_type,host_profession,guest_profession)values(v_candidate.user_id,v_uid,v_candidate.country,v_country,'Duo: '||v_activity||' · '||v_candidate.country||' vs '||v_country,'invited',now(),v_activity,v_candidate.profession,v_profession)returning id into v_duel_id;update public.scope_live_duel_queue set status='matched',matched_duel_id=v_duel_id,updated_at=now()where id in(v_candidate.id,v_queue_id);return jsonb_build_object('status','matched','duel_id',v_duel_id,'activity_type',v_activity);end if;
 return jsonb_build_object('status','waiting','queue_id',v_queue_id,'activity_type',v_activity);
end;$$;
revoke all on function public.scope_join_live_duo_activity_queue(text,text,text,text,text) from public,anon;
grant execute on function public.scope_join_live_duo_activity_queue(text,text,text,text,text) to authenticated;
