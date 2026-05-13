ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS league_logo text;
CREATE INDEX IF NOT EXISTS idx_matches_league_logo ON public.matches (league) WHERE league_logo IS NOT NULL;