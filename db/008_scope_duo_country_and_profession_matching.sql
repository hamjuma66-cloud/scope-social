-- Allow any country name or ISO code, and match custom "Other" professions.
create or replace function public.scope_join_live_duo_activity_queue(p_country text,p_opponent_country text default 'ANY',p_profession text default 'Other',p_custom_profession text default null,p_activity_type text default 'challenge')
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare v_uid uuid:=auth.uid();v_country text:=upper(left(coalesce(nullif(trim(p_country),''),'OTHER'),60));v_preferred text:=upper(left(coalesce(nullif(trim(p_opponent_country),''),'ANY'),60));v_profession text:=left(coalesce(nullif(trim(p_profession),''),'Other'),80);v_custom text:=left(nullif(trim(p_custom_profession),''),80);v_activity text:=lower(coalesce(nullif(trim(p_activity_type),''),'challenge'));v_candidate public.scope_live_duel_queue%rowtype;v_duel_id uuid;v_queue_id uuid;
begin
 if v_uid is null then raise exception 'Sign in to join the Duo queue.';end if;
 if v_activity not in('task','question_answer','debate','challenge','poll','other') then raise exception 'Choose a valid Duo activity.';end if;
 if v_country !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_country:='OTHER';end if;
 if v_preferred<>'ANY' and v_preferred !~ '^[A-Z0-9][A-Z0-9 _-]{1,59}$' then v_preferred:='ANY';end if;
 insert into public.scope_live_duel_queue(user_id,country,preferred_country,profession,custom_profession,activity_type,status,updated_at) values(v_uid,v_country,v_preferred,v_profession,v_custom,v_activity,'waiting',now())
 on conflict(user_id) where status='waiting' do update set country=excluded.country,preferred_country=excluded.preferred_country,profession=excluded.profession,custom_profession=excluded.custom_profession,activity_type=excluded.activity_type,updated_at=now() returning id into v_queue_id;
 select * into v_candidate from public.scope_live_duel_queue q where q.status='waiting' and q.user_id<>v_uid and q.activity_type=v_activity and(v_preferred='ANY' or q.country=v_preferred)and(q.preferred_country='ANY' or q.preferred_country=v_country)and((lower(q.profession)='other' and lower(v_profession)='other' and lower(coalesce(q.custom_profession,''))=lower(coalesce(v_custom,'')))or(lower(q.profession)=lower(v_profession) and lower(v_profession)<>'other')or lower(v_profession) in('any','student')or lower(q.profession) in('any','student'))order by q.created_at for update skip locked limit 1;
 if found then insert into public.scope_live_duels(host_id,guest_id,host_country,guest_country,title,status,updated_at,activity_type,host_profession,guest_profession)values(v_candidate.user_id,v_uid,v_candidate.country,v_country,'Duo: '||v_activity||' · '||v_candidate.country||' vs '||v_country,'invited',now(),v_activity,v_candidate.profession,v_profession)returning id into v_duel_id;update public.scope_live_duel_queue set status='matched',matched_duel_id=v_duel_id,updated_at=now()where id in(v_candidate.id,v_queue_id);return jsonb_build_object('status','matched','duel_id',v_duel_id,'activity_type',v_activity);end if;
 return jsonb_build_object('status','waiting','queue_id',v_queue_id,'activity_type',v_activity);
end;$$;
revoke all on function public.scope_join_live_duo_activity_queue(text,text,text,text,text) from public,anon;
grant execute on function public.scope_join_live_duo_activity_queue(text,text,text,text,text) to authenticated;
