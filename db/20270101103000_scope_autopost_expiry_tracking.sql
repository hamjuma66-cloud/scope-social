-- Track expiry only for externally sourced/autoposted opportunity records.
ALTER TABLE public.opportunities
  ADD COLUMN IF NOT EXISTS is_expired boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS expired_at timestamptz;
