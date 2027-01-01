-- Founder-only controls for SCOPE autonomous opportunity autopost.
CREATE OR REPLACE FUNCTION public.scope_autopost_set_enabled(p_enabled boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_job_id bigint;
BEGIN
  IF auth.uid() IS NULL OR NOT public.scope_is_owner() THEN
    RAISE EXCEPTION 'Founder access required';
  END IF;

  UPDATE public.scope_autopost_settings
  SET enabled = p_enabled, updated_at = now()
  WHERE id = true;

  UPDATE public.scope_autopost_sources
  SET is_active = p_enabled, updated_at = now()
  WHERE source_name = 'United Nations Careers';

  SELECT jobid INTO v_job_id
  FROM cron.job
  WHERE jobname = 'scope-opportunity-autopost-every-6-hours'
  LIMIT 1;

  IF v_job_id IS NOT NULL THEN
    PERFORM cron.alter_job(job_id := v_job_id, active := p_enabled);
  END IF;

  RETURN p_enabled;
END;
$$;

CREATE OR REPLACE FUNCTION public.scope_autopost_run_now()
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_enabled boolean;
  v_request_id bigint;
BEGIN
  IF auth.uid() IS NULL OR NOT public.scope_is_owner() THEN
    RAISE EXCEPTION 'Founder access required';
  END IF;

  SELECT enabled INTO v_enabled
  FROM public.scope_autopost_settings
  WHERE id = true;

  IF NOT COALESCE(v_enabled, false) THEN
    RAISE EXCEPTION 'SCOPE Autopost is paused';
  END IF;

  SELECT net.http_post(
    url := 'https://ngkuopgaikdbcaooqotq.supabase.co/functions/v1/scope-opportunity-autopost',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-scope-autopost-token',
      (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'scope_autopost_trigger_token')
    ),
    body := jsonb_build_object('trigger', 'founder-manual-run'),
    timeout_milliseconds := 25000
  ) INTO v_request_id;

  RETURN v_request_id;
END;
$$;

REVOKE ALL ON FUNCTION public.scope_autopost_set_enabled(boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.scope_autopost_run_now() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.scope_autopost_set_enabled(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.scope_autopost_run_now() TO authenticated;
