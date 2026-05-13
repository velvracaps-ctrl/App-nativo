CREATE TABLE IF NOT EXISTS public.daily_picks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pick_date DATE NOT NULL,
  prediction_id UUID NOT NULL REFERENCES public.predictions(id) ON DELETE CASCADE,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  score NUMERIC NOT NULL DEFAULT 0,
  adjusted_probability NUMERIC NOT NULL,
  reasoning TEXT,
  alternative_prediction_id UUID REFERENCES public.predictions(id) ON DELETE SET NULL,
  alternative_reasoning TEXT,
  decision TEXT,
  was_resolved BOOLEAN DEFAULT false,
  was_correct BOOLEAN,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_picks_date ON public.daily_picks(pick_date);
CREATE INDEX IF NOT EXISTS idx_daily_picks_match ON public.daily_picks(match_id);

ALTER TABLE public.daily_picks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Daily picks are public"
  ON public.daily_picks
  FOR SELECT
  USING (true);

CREATE POLICY "Admins manage daily picks"
  ON public.daily_picks
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Service role manages daily picks"
  ON public.daily_picks
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
