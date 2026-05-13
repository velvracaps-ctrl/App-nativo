
CREATE TABLE IF NOT EXISTS public.geocoding_cache (
  query_key TEXT PRIMARY KEY,
  query_name TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  found BOOLEAN NOT NULL DEFAULT false,
  hits INTEGER NOT NULL DEFAULT 1,
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_geocoding_cache_last_used ON public.geocoding_cache(last_used_at DESC);

ALTER TABLE public.geocoding_cache ENABLE ROW LEVEL SECURITY;

-- No public policies: only service role (which bypasses RLS) can access it.
