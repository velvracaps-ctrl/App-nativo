ALTER TABLE public.predictions
  ADD COLUMN IF NOT EXISTS market_odds NUMERIC,
  ADD COLUMN IF NOT EXISTS implied_probability NUMERIC,
  ADD COLUMN IF NOT EXISTS edge_percentage NUMERIC,
  ADD COLUMN IF NOT EXISTS expected_value NUMERIC,
  ADD COLUMN IF NOT EXISTS value_type TEXT,
  ADD COLUMN IF NOT EXISTS risk_level TEXT,
  ADD COLUMN IF NOT EXISTS decision TEXT,
  ADD COLUMN IF NOT EXISTS is_value_bet BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS analysis_layers JSONB;

CREATE INDEX IF NOT EXISTS idx_predictions_value_bet
  ON public.predictions (is_value_bet, expected_value DESC)
  WHERE is_value_bet = true;
