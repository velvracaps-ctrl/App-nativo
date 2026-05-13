
-- ============================================================
-- TABELA: ai_agent_analysis (5 agentes independentes)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_agent_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  agent_type TEXT NOT NULL CHECK (agent_type IN (
    'statistical_agent','context_agent','market_agent','risk_agent','live_agent','final_judge_agent'
  )),
  estimated_probability NUMERIC NOT NULL CHECK (estimated_probability BETWEEN 0 AND 1),
  recommended_market TEXT,
  confidence_level TEXT CHECK (confidence_level IN ('Alta','Média','Baixa')),
  risk_level TEXT CHECK (risk_level IN ('baixo','médio','alto')),
  reasoning TEXT,
  raw_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_agent_analysis_match ON public.ai_agent_analysis(match_id);
CREATE INDEX IF NOT EXISTS idx_ai_agent_analysis_agent ON public.ai_agent_analysis(agent_type);
CREATE INDEX IF NOT EXISTS idx_ai_agent_analysis_match_agent ON public.ai_agent_analysis(match_id, agent_type, created_at DESC);

ALTER TABLE public.ai_agent_analysis ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view agent analysis"
  ON public.ai_agent_analysis FOR SELECT
  USING (true);

CREATE POLICY "Service role can insert agent analysis"
  ON public.ai_agent_analysis FOR INSERT
  WITH CHECK (true);

-- ============================================================
-- TABELA: user_profiles_settings (perfil de risco)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_profiles_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  risk_profile TEXT NOT NULL DEFAULT 'balanced' CHECK (risk_profile IN ('conservative','balanced','aggressive')),
  favorite_leagues TEXT[] DEFAULT ARRAY[]::TEXT[],
  preferred_markets TEXT[] DEFAULT ARRAY[]::TEXT[],
  country TEXT,
  language TEXT DEFAULT 'pt',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.user_profiles_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile settings"
  ON public.user_profiles_settings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile settings"
  ON public.user_profiles_settings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile settings"
  ON public.user_profiles_settings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE TRIGGER trg_user_profiles_settings_updated
  BEFORE UPDATE ON public.user_profiles_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- ALTER predictions: quality_score, is_pick_of_day, result, profit_loss
-- ============================================================
ALTER TABLE public.predictions
  ADD COLUMN IF NOT EXISTS quality_score NUMERIC CHECK (quality_score BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS is_pick_of_day BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS result TEXT CHECK (result IN ('win','loss','push','void','pending')),
  ADD COLUMN IF NOT EXISTS profit_loss NUMERIC DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_predictions_quality_score ON public.predictions(quality_score DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_predictions_pick_of_day ON public.predictions(is_pick_of_day) WHERE is_pick_of_day = true;

-- ============================================================
-- ALTER prediction_results: closing_odd, closing_line_value, roi
-- ============================================================
ALTER TABLE public.prediction_results
  ADD COLUMN IF NOT EXISTS closing_odd NUMERIC,
  ADD COLUMN IF NOT EXISTS closing_line_value NUMERIC,
  ADD COLUMN IF NOT EXISTS roi NUMERIC;

-- ============================================================
-- ALTER daily_picks: alinhar com filtros novos
-- ============================================================
ALTER TABLE public.daily_picks
  ADD COLUMN IF NOT EXISTS quality_score NUMERIC,
  ADD COLUMN IF NOT EXISTS expected_value NUMERIC,
  ADD COLUMN IF NOT EXISTS market_odds NUMERIC,
  ADD COLUMN IF NOT EXISTS no_pick_reason TEXT;
