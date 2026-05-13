
ALTER TABLE public.geocoding_cache
  ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS next_retry_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_error TEXT;

CREATE INDEX IF NOT EXISTS idx_geocoding_cache_next_retry ON public.geocoding_cache(next_retry_at) WHERE next_retry_at IS NOT NULL;
