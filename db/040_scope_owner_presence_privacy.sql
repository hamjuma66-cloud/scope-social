-- Keep the owner invisible even to presence/last-seen surfaces.
update public.profiles
set is_temporarily_hidden=true,
    show_online_status=false,
    last_seen=null
where id='9da0c700-e355-4289-890a-1002f9d93478';

insert into public.profile_privacy(user_id,profile_visibility,show_email,show_activity,updated_at)
values ('9da0c700-e355-4289-890a-1002f9d93478','private',false,false,now())
on conflict (user_id) do update
set profile_visibility='private',show_email=false,show_activity=false,updated_at=now();
