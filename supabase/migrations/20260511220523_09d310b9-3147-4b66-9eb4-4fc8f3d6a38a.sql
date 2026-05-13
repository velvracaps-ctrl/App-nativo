
-- ============================================================
-- WC2026 — Calibração Dinâmica e Consenso Inteligente
-- ============================================================

-- 1. Reputação dos agentes
CREATE TABLE IF NOT EXISTS public.wc2026_agent_reputation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL UNIQUE,
  rating NUMERIC NOT NULL DEFAULT 1000,
  global_score NUMERIC NOT NULL DEFAULT 0.5,
  recent_score NUMERIC NOT NULL DEFAULT 0.5,
  historical_score NUMERIC NOT NULL DEFAULT 0.5,
  hit_rate NUMERIC NOT NULL DEFAULT 0,
  miss_rate NUMERIC NOT NULL DEFAULT 0,
  contribution_score NUMERIC NOT NULL DEFAULT 0.5,
  total_predictions INT NOT NULL DEFAULT 0,
  correct_predictions INT NOT NULL DEFAULT 0,
  last_recalibrated_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Pesos dinâmicos
CREATE TABLE IF NOT EXISTS public.wc2026_dynamic_weights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL,
  context_key TEXT NOT NULL, -- 'classico' | 'mata_mata' | 'fase_grupos' | 'emocional' | 'fisico' | 'tecnico' | 'aberto' | 'fechado' | 'zebra' | 'pressao' | 'equilibrado' | 'caotico' | 'defensivo' | 'ofensivo' | 'live' | 'global'
  base_weight NUMERIC NOT NULL DEFAULT 1.0,
  contextual_weight NUMERIC NOT NULL DEFAULT 1.0,
  current_weight NUMERIC NOT NULL DEFAULT 1.0,
  sample_size INT NOT NULL DEFAULT 0,
  last_adjusted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(agent_id, context_key)
);

-- 3. Contexto do jogo
CREATE TABLE IF NOT EXISTS public.wc2026_game_context (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL UNIQUE,
  primary_type TEXT NOT NULL, -- principal classificação
  secondary_types TEXT[] NOT NULL DEFAULT '{}',
  intensity NUMERIC NOT NULL DEFAULT 0.5, -- 0..1
  emotional_load NUMERIC NOT NULL DEFAULT 0.5,
  physical_load NUMERIC NOT NULL DEFAULT 0.5,
  tactical_complexity NUMERIC NOT NULL DEFAULT 0.5,
  zebra_potential NUMERIC NOT NULL DEFAULT 0.0,
  pressure_index NUMERIC NOT NULL DEFAULT 0.5,
  knockout BOOLEAN NOT NULL DEFAULT false,
  rivalry BOOLEAN NOT NULL DEFAULT false,
  classified_by TEXT NOT NULL DEFAULT 'ai',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Consensus engine
CREATE TABLE IF NOT EXISTS public.wc2026_consensus_engine (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL,
  consensus_score NUMERIC NOT NULL DEFAULT 0.5,
  alignment_score NUMERIC NOT NULL DEFAULT 0.5,
  conflict_score NUMERIC NOT NULL DEFAULT 0.0,
  strong_consensus BOOLEAN NOT NULL DEFAULT false,
  agents_aligned INT NOT NULL DEFAULT 0,
  agents_total INT NOT NULL DEFAULT 0,
  weighted_prediction JSONB NOT NULL DEFAULT '{}'::jsonb,
  divergence_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  context_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_consensus_match ON public.wc2026_consensus_engine(match_id, created_at DESC);

-- 5. Prediction accuracy
CREATE TABLE IF NOT EXISTS public.wc2026_prediction_accuracy (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL,
  agent_id TEXT NOT NULL,
  predicted JSONB NOT NULL,
  actual JSONB,
  was_accurate BOOLEAN,
  brier_score NUMERIC,
  confidence_at_pred NUMERIC,
  context_key TEXT,
  weight_used NUMERIC,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_pred_accuracy_agent ON public.wc2026_prediction_accuracy(agent_id, calculated_at DESC);
CREATE INDEX IF NOT EXISTS idx_wc2026_pred_accuracy_match ON public.wc2026_prediction_accuracy(match_id);

-- 6. Post-match learning
CREATE TABLE IF NOT EXISTS public.wc2026_post_match_learning (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL,
  consensus_was_correct BOOLEAN,
  agents_correct TEXT[] NOT NULL DEFAULT '{}',
  agents_incorrect TEXT[] NOT NULL DEFAULT '{}',
  detected_patterns JSONB NOT NULL DEFAULT '{}'::jsonb,
  why_failed TEXT,
  why_succeeded TEXT,
  applied_adjustments JSONB NOT NULL DEFAULT '{}'::jsonb,
  context_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_post_match_match ON public.wc2026_post_match_learning(match_id);

-- 7. Confidence engine
CREATE TABLE IF NOT EXISTS public.wc2026_confidence_engine (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL,
  confidence_score NUMERIC NOT NULL DEFAULT 0.5,
  confidence_level TEXT NOT NULL DEFAULT 'Média', -- Muito Baixa | Baixa | Média | Alta | Muito Alta
  components JSONB NOT NULL DEFAULT '{}'::jsonb, -- {alignment, history, context, divergence, momentum, stability, external}
  stable BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_confidence_match ON public.wc2026_confidence_engine(match_id, created_at DESC);

-- 8. Uncertainty engine
CREATE TABLE IF NOT EXISTS public.wc2026_uncertainty_engine (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL,
  uncertainty_score NUMERIC NOT NULL DEFAULT 0.0,
  high_divergence BOOLEAN NOT NULL DEFAULT false,
  bad_signals BOOLEAN NOT NULL DEFAULT false,
  chaotic_context BOOLEAN NOT NULL DEFAULT false,
  recommendation_dampener NUMERIC NOT NULL DEFAULT 1.0,
  reasoning TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_uncertainty_match ON public.wc2026_uncertainty_engine(match_id, created_at DESC);

-- 9. Agent performance histórico granular
CREATE TABLE IF NOT EXISTS public.wc2026_agent_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL,
  match_id UUID,
  context_key TEXT,
  phase TEXT, -- 'group' | 'r16' | 'qf' | 'sf' | 'final' | 'friendly'
  team_id TEXT,
  accuracy NUMERIC,
  brier NUMERIC,
  impact_score NUMERIC,
  contribution NUMERIC,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_perf_agent ON public.wc2026_agent_performance(agent_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_wc2026_perf_ctx ON public.wc2026_agent_performance(agent_id, context_key);

-- 10. Contextual scores agregados
CREATE TABLE IF NOT EXISTS public.wc2026_contextual_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL,
  context_key TEXT NOT NULL,
  score NUMERIC NOT NULL DEFAULT 0.5,
  sample_size INT NOT NULL DEFAULT 0,
  hit_rate NUMERIC NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(agent_id, context_key)
);

-- 11. Calibration logs
CREATE TABLE IF NOT EXISTS public.wc2026_calibration_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_type TEXT NOT NULL, -- 'full' | 'agent' | 'context' | 'post-match'
  agents_affected TEXT[] NOT NULL DEFAULT '{}',
  adjustments JSONB NOT NULL DEFAULT '{}'::jsonb,
  metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  triggered_by TEXT,
  duration_ms INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_calib_logs_created ON public.wc2026_calibration_logs(created_at DESC);

-- 12. Memória contextual da Copa
CREATE TABLE IF NOT EXISTS public.wc2026_world_cup_memory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id TEXT NOT NULL,
  pattern_key TEXT NOT NULL, -- 'pressure' | 'knockout' | 'emotional' | 'crowd' | 'fatigue' | 'rivalry' | 'historic'
  observation JSONB NOT NULL DEFAULT '{}'::jsonb,
  strength NUMERIC NOT NULL DEFAULT 0.5,
  sample_size INT NOT NULL DEFAULT 0,
  last_seen_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, pattern_key)
);
CREATE INDEX IF NOT EXISTS idx_wc2026_memory_team ON public.wc2026_world_cup_memory(team_id);

-- ============================================================
-- RLS — leitura para autenticados, escrita só admin (service role bypassa)
-- ============================================================
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'wc2026_agent_reputation','wc2026_dynamic_weights','wc2026_game_context',
    'wc2026_consensus_engine','wc2026_prediction_accuracy','wc2026_post_match_learning',
    'wc2026_confidence_engine','wc2026_uncertainty_engine','wc2026_agent_performance',
    'wc2026_contextual_scores','wc2026_calibration_logs','wc2026_world_cup_memory'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS "wc2026_read_all" ON public.%I', t);
    EXECUTE format('CREATE POLICY "wc2026_read_all" ON public.%I FOR SELECT TO authenticated USING (true)', t);
    EXECUTE format('DROP POLICY IF EXISTS "wc2026_admin_write" ON public.%I', t);
    EXECUTE format('CREATE POLICY "wc2026_admin_write" ON public.%I FOR ALL TO authenticated USING (public.has_role(auth.uid(), ''admin''::app_role)) WITH CHECK (public.has_role(auth.uid(), ''admin''::app_role))', t);
  END LOOP;
END $$;

-- Triggers de updated_at
CREATE TRIGGER wc2026_agent_reputation_updated BEFORE UPDATE ON public.wc2026_agent_reputation FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER wc2026_dynamic_weights_updated BEFORE UPDATE ON public.wc2026_dynamic_weights FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER wc2026_game_context_updated BEFORE UPDATE ON public.wc2026_game_context FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER wc2026_contextual_scores_updated BEFORE UPDATE ON public.wc2026_contextual_scores FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER wc2026_world_cup_memory_updated BEFORE UPDATE ON public.wc2026_world_cup_memory FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
