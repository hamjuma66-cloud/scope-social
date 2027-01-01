-- Activate verified source publishing and schedule SCOPE autopost every six hours (UTC).
UPDATE public.scope_autopost_settings
SET enabled = true, interval_hours = 6, updated_at = now()
WHERE id = true;

UPDATE public.scope_autopost_sources
SET is_active = true, auto_publish = true, max_items = 100, updated_at = now()
WHERE source_name = 'United Nations Careers';

SELECT cron.schedule(
  'scope-opportunity-autopost-every-6-hours',
  '0 */6 * * *',
  $job$
    SELECT net.http_post(
      url := 'https://ngkuopgaikdbcaooqotq.supabase.co/functions/v1/scope-opportunity-autopost',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-scope-autopost-token',
        (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'scope_autopost_trigger_token')
      ),
      body := jsonb_build_object('trigger', 'scheduled'),
      timeout_milliseconds := 25000
    );
  $job$
);