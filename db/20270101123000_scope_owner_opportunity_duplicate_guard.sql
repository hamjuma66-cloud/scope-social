-- Guard Founder publishing against duplicate official application URLs.
CREATE OR REPLACE FUNCTION public.scope_owner_publish_discovery(p_discovery_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE d public.scope_autopost_discoveries%ROWTYPE; v_opportunity_id uuid;
BEGIN
 IF auth.uid() IS NULL OR NOT public.scope_is_owner() THEN RAISE EXCEPTION 'Founder access required'; END IF;
 SELECT * INTO d FROM public.scope_autopost_discoveries WHERE id=p_discovery_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Discovery listing not found'; END IF;
 IF d.status <> 'pending' THEN RAISE EXCEPTION 'Only pending listings can be published'; END IF;
 IF NULLIF(btrim(d.title),'') IS NULL OR NULLIF(btrim(d.organization),'') IS NULL OR NULLIF(btrim(d.category),'') IS NULL OR NULLIF(btrim(d.country),'') IS NULL THEN RAISE EXCEPTION 'Title, organisation, category and country are required'; END IF;
 IF d.application_url IS NULL OR d.application_url !~* '^https://' OR d.source_url !~* '^https://' THEN RAISE EXCEPTION 'Secure official application and source links are required'; END IF;
 IF d.deadline IS NOT NULL AND d.deadline<=now() THEN RAISE EXCEPTION 'This opportunity deadline has passed'; END IF;
 SELECT id INTO v_opportunity_id FROM public.opportunities
 WHERE external_reference=d.external_reference
    OR (application_url IS NOT NULL AND lower(btrim(application_url))=lower(btrim(d.application_url))
        AND (external_reference IS NULL OR external_reference<>d.external_reference))
 LIMIT 1;
 IF v_opportunity_id IS NULL THEN
  INSERT INTO public.opportunities(title,organization,description,category,opportunity_type,country,region,city,application_url,deadline,is_verified,created_by,user_id,source_name,source_url,external_reference,published_at,is_paid,is_expired)
  VALUES(btrim(d.title),btrim(d.organization),COALESCE(d.description,''),btrim(d.category),btrim(d.category),btrim(d.country),NULLIF(btrim(d.location),''),NULL,d.application_url,d.deadline,true,NULL,NULL,d.source_name,d.source_url,d.external_reference,d.published_at,NULL,false)
  RETURNING id INTO v_opportunity_id;
 END IF;
 UPDATE public.scope_autopost_discoveries SET status='published',published_opportunity_id=v_opportunity_id,updated_at=now() WHERE id=p_discovery_id;
 RETURN v_opportunity_id;
END; $$;
CREATE OR REPLACE FUNCTION public.scope_owner_publish_manual_opportunity(p_title text,p_organization text,p_description text,p_category text,p_country text,p_location text,p_application_url text,p_deadline timestamptz,p_is_paid boolean,p_source_url text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE v_reference text; v_discovery_id uuid; v_opportunity_id uuid; v_source_url text;
BEGIN
 IF auth.uid() IS NULL OR NOT public.scope_is_owner() THEN RAISE EXCEPTION 'Founder access required'; END IF;
 IF NULLIF(btrim(p_title),'') IS NULL OR NULLIF(btrim(p_organization),'') IS NULL OR NULLIF(btrim(p_description),'') IS NULL OR NULLIF(btrim(p_category),'') IS NULL OR NULLIF(btrim(p_country),'') IS NULL THEN RAISE EXCEPTION 'Title, organisation, description, category and country are required'; END IF;
 IF p_application_url IS NULL OR p_application_url !~* '^https://' THEN RAISE EXCEPTION 'A secure official application URL is required'; END IF;
 IF p_deadline IS NOT NULL AND p_deadline<=now() THEN RAISE EXCEPTION 'The deadline must be in the future'; END IF;
 v_source_url:=COALESCE(NULLIF(btrim(p_source_url),''),p_application_url);
 IF v_source_url !~* '^https://' THEN RAISE EXCEPTION 'The source URL must use HTTPS'; END IF;
 SELECT id INTO v_opportunity_id FROM public.opportunities
 WHERE application_url IS NOT NULL AND lower(btrim(application_url))=lower(btrim(p_application_url)) LIMIT 1;
 IF v_opportunity_id IS NOT NULL THEN RAISE EXCEPTION 'An opportunity with this official application URL already exists'; END IF;
 v_reference:='founder-manual:'||gen_random_uuid()::text;
 INSERT INTO public.scope_autopost_discoveries(external_reference,title,organization,category,country,location,application_url,source_url,source_name,description,deadline,status,review_note)
 VALUES(v_reference,btrim(p_title),btrim(p_organization),btrim(p_category),btrim(p_country),NULLIF(btrim(p_location),''),p_application_url,v_source_url,'Founder Manual Entry',btrim(p_description),p_deadline,'pending','Manually added and approved by Founder')
 RETURNING id INTO v_discovery_id;
 INSERT INTO public.opportunities(title,organization,description,category,opportunity_type,country,region,city,application_url,deadline,is_verified,created_by,user_id,source_name,source_url,external_reference,published_at,is_paid,is_expired)
 VALUES(btrim(p_title),btrim(p_organization),btrim(p_description),btrim(p_category),btrim(p_category),btrim(p_country),NULLIF(btrim(p_location),''),NULL,p_application_url,p_deadline,true,NULL,NULL,'Founder Manual Entry',v_source_url,v_reference,now(),p_is_paid,false)
 RETURNING id INTO v_opportunity_id;
 UPDATE public.scope_autopost_discoveries SET status='published',published_opportunity_id=v_opportunity_id,updated_at=now() WHERE id=v_discovery_id;
 RETURN v_opportunity_id;
END; $$;
REVOKE ALL ON FUNCTION public.scope_owner_publish_discovery(uuid) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.scope_owner_publish_manual_opportunity(text,text,text,text,text,text,text,timestamptz,boolean,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.scope_owner_publish_discovery(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.scope_owner_publish_manual_opportunity(text,text,text,text,text,text,text,timestamptz,boolean,text) TO authenticated;
