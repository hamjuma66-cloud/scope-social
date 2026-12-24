create or replace function public.scope_create_organization_profile(
  p_organization_name text,
  p_description text,
  p_category text default null,
  p_country text default null,
  p_website text default null,
  p_contact_email text default null,
  p_phone text default null,
  p_logo_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_org_id uuid;
  v_name text := left(btrim(coalesce(p_organization_name,'')),160);
  v_description text := left(btrim(coalesce(p_description,'')),4000);
begin
  if auth.uid() is null then
    raise exception 'Sign in to register an organization.' using errcode='42501';
  end if;
  if v_name='' or v_description='' then
    raise exception 'Organization name and description are required.' using errcode='22023';
  end if;
  insert into public.scope_organization_profiles
    (user_id,organization_name,description,category,country,website,contact_email,phone,logo_url)
  values
    (auth.uid(),v_name,v_description,left(nullif(btrim(p_category),''),80),left(nullif(btrim(p_country),''),100),
     left(nullif(btrim(p_website),''),500),left(nullif(btrim(p_contact_email),''),200),left(nullif(btrim(p_phone),''),60),p_logo_url)
  on conflict (user_id) do update set
    organization_name=excluded.organization_name,
    description=excluded.description,
    category=excluded.category,
    country=excluded.country,
    website=excluded.website,
    contact_email=excluded.contact_email,
    phone=excluded.phone,
    logo_url=coalesce(excluded.logo_url,public.scope_organization_profiles.logo_url)
  returning id into v_org_id;

  insert into public.scope_workspace_members
    (entity_type,entity_id,user_id,member_role,membership_status,can_post,can_message,can_invite)
  values ('organization',v_org_id,auth.uid(),'owner','active',true,true,true)
  on conflict (entity_type,entity_id,user_id) do update set
    member_role='owner',membership_status='active',can_post=true,can_message=true,can_invite=true,updated_at=now();

  return v_org_id;
end;
$$;

revoke all on function public.scope_create_organization_profile(text,text,text,text,text,text,text,text) from public,anon;
grant execute on function public.scope_create_organization_profile(text,text,text,text,text,text,text,text) to authenticated;