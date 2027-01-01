-- SCOPE autonomous opportunity autopost foundation.
-- Additive only: preserves all existing opportunity rows and member-created posts.
ALTER TABLE public.opportunities
  ADD COLUMN IF NOT EXISTS source_name text,
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS external_reference text,
  ADD COLUMN IF NOT EXISTS opportunity_type text,
  ADD COLUMN IF NOT EXISTS published_at timestamptz,
  ADD COLUMN IF NOT EXISTS is_paid boolean;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'opportunities_external_reference_key'
      AND conrelid = 'public.opportunities'::regclass
  ) THEN
    ALTER TABLE public.opportunities
      ADD CONSTRAINT opportunities_external_reference_key UNIQUE (external_reference);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.scope_autopost_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  enabled boolean NOT NULL DEFAULT false,
  interval_hours integer NOT NULL DEFAULT 6 CHECK (interval_hours BETWEEN 1 AND 24),
  last_run_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.scope_autopost_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name text NOT NULL,
  feed_url text NOT NULL UNIQUE,
  allowed_host text NOT NULL,
  country_scope text NOT NULL DEFAULT 'International',
  is_active boolean NOT NULL DEFAULT true,
  auto_publish boolean NOT NULL DEFAULT false,
  max_items integer NOT NULL DEFAULT 40 CHECK (max_items BETWEEN 1 AND 100),
  last_checked_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.scope_autopost_discoveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid REFERENCES public.scope_autopost_sources(id) ON DELETE SET NULL,
  external_reference text NOT NULL UNIQUE,
  title text NOT NULL,
  organization text NOT NULL,
  category text NOT NULL,
  country text,
  location text,
  application_url text,
  source_url text NOT NULL,
  source_name text NOT NULL,
  description text NOT NULL DEFAULT '',
  deadline timestamptz,
  published_at timestamptz,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','published','rejected','expired')),
  review_note text,
  published_opportunity_id uuid REFERENCES public.opportunities(id) ON DELETE SET NULL,
  discovered_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.scope_autopost_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid REFERENCES public.scope_autopost_sources(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'running'
    CHECK (status IN ('running','success','partial','failed')),
  fetched_count integer NOT NULL DEFAULT 0,
  parsed_count integer NOT NULL DEFAULT 0,
  queued_count integer NOT NULL DEFAULT 0,
  published_count integer NOT NULL DEFAULT 0,
  skipped_count integer NOT NULL DEFAULT 0,
  error_message text,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS scope_autopost_discoveries_status_idx
  ON public.scope_autopost_discoveries(status, discovered_at DESC);
CREATE INDEX IF NOT EXISTS scope_autopost_runs_started_idx
  ON public.scope_autopost_runs(started_at DESC);
CREATE INDEX IF NOT EXISTS scope_autopost_sources_active_idx
  ON public.scope_autopost_sources(is_active);

ALTER TABLE public.scope_autopost_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scope_autopost_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scope_autopost_discoveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scope_autopost_runs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.scope_autopost_settings FROM anon, authenticated;
REVOKE ALL ON public.scope_autopost_sources FROM anon, authenticated;
REVOKE ALL ON public.scope_autopost_discoveries FROM anon, authenticated;
REVOKE ALL ON public.scope_autopost_runs FROM anon, authenticated;

GRANT SELECT, UPDATE ON public.scope_autopost_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scope_autopost_sources TO authenticated;
GRANT SELECT, UPDATE ON public.scope_autopost_discoveries TO authenticated;
GRANT SELECT ON public.scope_autopost_runs TO authenticated;
GRANT ALL ON public.scope_autopost_settings TO service_role;
GRANT ALL ON public.scope_autopost_sources TO service_role;
GRANT ALL ON public.scope_autopost_discoveries TO service_role;
GRANT ALL ON public.scope_autopost_runs TO service_role;
GRANT ALL ON public.opportunities TO service_role;

CREATE POLICY scope_autopost_settings_owner_read
  ON public.scope_autopost_settings FOR SELECT TO authenticated
  USING (public.scope_is_owner());
CREATE POLICY scope_autopost_settings_owner_update
  ON public.scope_autopost_settings FOR UPDATE TO authenticated
  USING (public.scope_is_owner()) WITH CHECK (public.scope_is_owner());

CREATE POLICY scope_autopost_sources_owner_all
  ON public.scope_autopost_sources FOR ALL TO authenticated
  USING (public.scope_is_owner()) WITH CHECK (public.scope_is_owner());

CREATE POLICY scope_autopost_discoveries_owner_read
  ON public.scope_autopost_discoveries FOR SELECT TO authenticated
  USING (public.scope_is_owner());
CREATE POLICY scope_autopost_discoveries_owner_update
  ON public.scope_autopost_discoveries FOR UPDATE TO authenticated
  USING (public.scope_is_owner()) WITH CHECK (public.scope_is_owner());

CREATE POLICY scope_autopost_runs_owner_read
  ON public.scope_autopost_runs FOR SELECT TO authenticated
  USING (public.scope_is_owner());

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO service_role;

CREATE TABLE IF NOT EXISTS private.scope_autopost_secrets (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  token_sha256 text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE private.scope_autopost_secrets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.scope_autopost_secrets FROM PUBLIC, anon, authenticated;
GRANT SELECT ON private.scope_autopost_secrets TO service_role;

CREATE OR REPLACE FUNCTION public.scope_autopost_get_secret_hash()
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT token_sha256
  FROM private.scope_autopost_secrets
  WHERE id = true
$$;
REVOKE ALL ON FUNCTION public.scope_autopost_get_secret_hash() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.scope_autopost_get_secret_hash() TO service_role;

INSERT INTO public.scope_autopost_settings (id, enabled, interval_hours)
VALUES (true, true, 6)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.scope_autopost_sources
  (source_name, feed_url, allowed_host, country_scope, is_active, auto_publish, max_items)
VALUES
  ('United Nations Careers', 'https://careers.un.org/jobfeed?isPage=true', 'careers.un.org', 'International', true, false, 40)
ON CONFLICT (feed_url) DO NOTHING;

DO $$
DECLARE
  v_token text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM vault.secrets WHERE name = 'scope_autopost_trigger_token') THEN
    v_token := encode(extensions.gen_random_bytes(32), 'hex');
    PERFORM vault.create_secret(v_token, 'scope_autopost_trigger_token',
      'Private trigger token for the SCOPE autonomous opportunity autopost schedule');
    INSERT INTO private.scope_autopost_secrets (id, token_sha256)
    VALUES (true, encode(extensions.digest(v_token, 'sha256'), 'hex'))
    ON CONFLICT (id) DO UPDATE
      SET token_sha256 = EXCLUDED.token_sha256, created_at = now();
  END IF;
END $$;
