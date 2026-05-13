-- ════════════════════════════════════════════════════════════════
-- ORACLE SYSTEM v3.0 — 4 novas tabelas
-- ════════════════════════════════════════════════════════════════

-- 1) agent_runs: log de cada execução de agente
CREATE TABLE IF NOT EXISTS public.agent_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL,
  match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE,
  output_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  confidence NUMERIC,
  duration_ms INTEGER,
  success BOOLEAN NOT NULL DEFAULT true,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_runs_match ON public.agent_runs(match_id);
CREATE INDEX IF NOT EXISTS idx_agent_runs_agent ON public.agent_runs(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_runs_created ON public.agent_runs(created_at DESC);

ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view agent_runs" ON public.agent_runs
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 2) prediction_ensemble: consenso ponderado do Maestro
CREATE TABLE IF NOT EXISTS public.prediction_ensemble (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  prediction_id UUID REFERENCES public.predictions(id) ON DELETE CASCADE,
  market_name TEXT NOT NULL,
  weights JSONB NOT NULL DEFAULT '{}'::jsonb,
  agent_outputs JSONB NOT NULL DEFAULT '{}'::jsonb,
  final_probability NUMERIC NOT NULL,
  ci_lower NUMERIC,
  ci_upper NUMERIC,
  sentinel_score NUMERIC,
  consensus_confidence TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ensemble_match ON public.prediction_ensemble(match_id);
CREATE INDEX IF NOT EXISTS idx_ensemble_prediction ON public.prediction_ensemble(prediction_id);

ALTER TABLE public.prediction_ensemble ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view ensemble" ON public.prediction_ensemble
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 3) market_drift_log: log de drift detectado
CREATE TABLE IF NOT EXISTS public.market_drift_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_key TEXT NOT NULL,
  accuracy_before NUMERIC NOT NULL,
  accuracy_after NUMERIC NOT NULL,
  drift_pct NUMERIC NOT NULL,
  sample_size INTEGER NOT NULL,
  action_taken TEXT NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_drift_market ON public.market_drift_log(market_key);
CREATE INDEX IF NOT EXISTS idx_drift_detected ON public.market_drift_log(detected_at DESC);

ALTER TABLE public.market_drift_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view drift_log" ON public.market_drift_log
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 4) team_elo_ratings: Elo rating por time
CREATE TABLE IF NOT EXISTS public.team_elo_ratings (
  team_name TEXT PRIMARY KEY,
  elo_rating NUMERIC NOT NULL DEFAULT 1500,
  form_last5 JSONB DEFAULT '[]'::jsonb,
  avg_goals_scored NUMERIC DEFAULT 0,
  avg_goals_conceded NUMERIC DEFAULT 0,
  matches_played INTEGER DEFAULT 0,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_elo_rating ON public.team_elo_ratings(elo_rating DESC);

ALTER TABLE public.team_elo_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated view elo" ON public.team_elo_ratings
FOR SELECT TO authenticated
USING (true);

-- Função para registrar agent_run (usada pelas edges)
CREATE OR REPLACE FUNCTION public.log_agent_run(
  p_agent_id TEXT,
  p_match_id UUID,
  p_output JSONB,
  p_confidence NUMERIC DEFAULT NULL,
  p_duration_ms INTEGER DEFAULT NULL,
  p_success BOOLEAN DEFAULT true,
  p_error TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.agent_runs (agent_id, match_id, output_json, confidence, duration_ms, success, error)
  VALUES (p_agent_id, p_match_id, p_output, p_confidence, p_duration_ms, p_success, p_error)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- Função: pesos dinâmicos dos agentes baseados em performance recente (4 semanas)
CREATE OR REPLACE FUNCTION public.get_agent_weights()
RETURNS JSONB
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quant_acc NUMERIC;
  v_tactic_acc NUMERIC;
  v_sentinel_acc NUMERIC;
  v_total NUMERIC;
  v_w_quant NUMERIC := 0.55;
  v_w_tactic NUMERIC := 0.30;
  v_w_sentinel NUMERIC := 0.15;
BEGIN
  -- Acurácia média global das predições nas últimas 4 semanas
  SELECT AVG(CASE WHEN pr.was_accurate THEN 1.0 ELSE 0.0 END)
  INTO v_quant_acc
  FROM prediction_results pr
  WHERE pr.calculated_at > now() - interval '28 days';

  -- Se temos dados suficientes, ajustar pesos sutilmente
  IF v_quant_acc IS NOT NULL AND v_quant_acc > 0 THEN
    -- Quanto melhor a acurácia base (Quant), mais peso ele recebe
    v_w_quant := GREATEST(0.40, LEAST(0.70, 0.40 + v_quant_acc * 0.40));
    v_w_tactic := GREATEST(0.20, LEAST(0.40, 1.0 - v_w_quant - 0.15));
    v_w_sentinel := 1.0 - v_w_quant - v_w_tactic;
  END IF;

  RETURN jsonb_build_object(
    'quant', ROUND(v_w_quant, 3),
    'tactician', ROUND(v_w_tactic, 3),
    'sentinel', ROUND(v_w_sentinel, 3),
    'based_on_acc', COALESCE(ROUND(v_quant_acc, 3), 0)
  );
END;
$$;