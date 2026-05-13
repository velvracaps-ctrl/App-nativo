-- =========================================================
-- Modo Copa 2026 — Laboratório de IA (tabelas isoladas wc2026_*)
-- =========================================================

-- 1) Catálogo de agentes
CREATE TABLE IF NOT EXISTS public.wc2026_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  description TEXT,
  system_prompt TEXT,
  model TEXT NOT NULL DEFAULT 'google/gemini-2.5-pro',
  is_active BOOLEAN NOT NULL DEFAULT true,
  weight NUMERIC NOT NULL DEFAULT 1.0,
  current_score NUMERIC NOT NULL DEFAULT 0,
  total_runs INTEGER NOT NULL DEFAULT 0,
  total_hits INTEGER NOT NULL DEFAULT 0,
  total_misses INTEGER NOT NULL DEFAULT 0,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2) Outputs por agente/jogo
CREATE TABLE IF NOT EXISTS public.wc2026_agent_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_slug TEXT NOT NULL,
  match_id UUID,
  external_match_id TEXT,
  output JSONB NOT NULL,
  confidence NUMERIC,
  insight TEXT,
  duration_ms INTEGER,
  was_accurate BOOLEAN,
  validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_outputs_match ON public.wc2026_agent_outputs(match_id);
CREATE INDEX IF NOT EXISTS idx_wc2026_outputs_agent ON public.wc2026_agent_outputs(agent_slug);
CREATE INDEX IF NOT EXISTS idx_wc2026_outputs_created ON public.wc2026_agent_outputs(created_at DESC);

-- 3) Análise consolidada por jogo
CREATE TABLE IF NOT EXISTS public.wc2026_match_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID,
  external_match_id TEXT,
  summary TEXT,
  highlights JSONB DEFAULT '[]'::jsonb,
  final_confidence NUMERIC,
  generated_by JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_match_analysis_match ON public.wc2026_match_analysis(match_id);

-- 4) Momentum ao vivo
CREATE TABLE IF NOT EXISTS public.wc2026_live_momentum (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID,
  minute INTEGER,
  momentum_home NUMERIC,
  momentum_away NUMERIC,
  pressure_index NUMERIC,
  energy_level NUMERIC,
  narrative TEXT,
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_live_momentum_match ON public.wc2026_live_momentum(match_id, created_at DESC);

-- 5) Psicológico
CREATE TABLE IF NOT EXISTS public.wc2026_psychology (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID,
  home_emotional_state TEXT,
  away_emotional_state TEXT,
  pressure_home NUMERIC,
  pressure_away NUMERIC,
  risk_factors JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6) Mercado
CREATE TABLE IF NOT EXISTS public.wc2026_market_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID,
  market_signals JSONB DEFAULT '{}'::jsonb,
  consensus_strength NUMERIC,
  divergence_score NUMERIC,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7) Tática
CREATE TABLE IF NOT EXISTS public.wc2026_tactical_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID,
  home_formation TEXT,
  away_formation TEXT,
  key_battles JSONB DEFAULT '[]'::jsonb,
  transitions JSONB DEFAULT '{}'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8) Eventos pontuais (gol cedo, cartão, etc.)
CREATE TABLE IF NOT EXISTS public.wc2026_event_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID,
  event_type TEXT NOT NULL,
  probability NUMERIC,
  window_minutes TEXT,
  rationale TEXT,
  was_observed BOOLEAN,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9) Consenso central
CREATE TABLE IF NOT EXISTS public.wc2026_consensus_engine (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID,
  external_match_id TEXT,
  agents_used TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  divergences JSONB DEFAULT '[]'::jsonb,
  final_score NUMERIC,
  confidence NUMERIC,
  human_summary TEXT,
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_consensus_match ON public.wc2026_consensus_engine(match_id);

-- 10) Logs/telemetria
CREATE TABLE IF NOT EXISTS public.wc2026_agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_slug TEXT,
  match_id UUID,
  level TEXT NOT NULL DEFAULT 'info',
  message TEXT,
  meta JSONB DEFAULT '{}'::jsonb,
  duration_ms INTEGER,
  success BOOLEAN,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_logs_agent ON public.wc2026_agent_logs(agent_slug, created_at DESC);

-- 11) Comportamento de usuário no Lab
CREATE TABLE IF NOT EXISTS public.wc2026_user_behavior (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  event_type TEXT NOT NULL,
  match_id UUID,
  agent_slug TEXT,
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_behavior_user ON public.wc2026_user_behavior(user_id, created_at DESC);

-- 12) Engajamento (sessão)
CREATE TABLE IF NOT EXISTS public.wc2026_user_engagement (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  session_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  session_end TIMESTAMPTZ,
  duration_seconds INTEGER,
  screens_visited INTEGER DEFAULT 0,
  agents_viewed TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_engagement_user ON public.wc2026_user_engagement(user_id, session_start DESC);

-- 13) Performance agregada dos agentes (snapshots)
CREATE TABLE IF NOT EXISTS public.wc2026_ai_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_slug TEXT NOT NULL,
  period TEXT NOT NULL DEFAULT 'daily',
  period_start TIMESTAMPTZ NOT NULL,
  total_runs INTEGER DEFAULT 0,
  hits INTEGER DEFAULT 0,
  misses INTEGER DEFAULT 0,
  accuracy NUMERIC,
  avg_confidence NUMERIC,
  impact_score NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wc2026_perf_agent ON public.wc2026_ai_performance(agent_slug, period_start DESC);

-- =========================================================
-- updated_at triggers
-- =========================================================
CREATE TRIGGER trg_wc2026_agents_updated
BEFORE UPDATE ON public.wc2026_agents
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_wc2026_match_analysis_updated
BEFORE UPDATE ON public.wc2026_match_analysis
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- RLS
-- =========================================================
ALTER TABLE public.wc2026_agents              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_agent_outputs       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_match_analysis      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_live_momentum       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_psychology          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_market_analysis     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_tactical_analysis   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_event_predictions   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_consensus_engine    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_agent_logs          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_user_behavior       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_user_engagement     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wc2026_ai_performance      ENABLE ROW LEVEL SECURITY;

-- Catálogos / análises públicos (somente leitura)
CREATE POLICY "wc2026_agents_select_all" ON public.wc2026_agents FOR SELECT USING (true);
CREATE POLICY "wc2026_outputs_select_all" ON public.wc2026_agent_outputs FOR SELECT USING (true);
CREATE POLICY "wc2026_match_analysis_select_all" ON public.wc2026_match_analysis FOR SELECT USING (true);
CREATE POLICY "wc2026_momentum_select_all" ON public.wc2026_live_momentum FOR SELECT USING (true);
CREATE POLICY "wc2026_psychology_select_all" ON public.wc2026_psychology FOR SELECT USING (true);
CREATE POLICY "wc2026_market_select_all" ON public.wc2026_market_analysis FOR SELECT USING (true);
CREATE POLICY "wc2026_tactical_select_all" ON public.wc2026_tactical_analysis FOR SELECT USING (true);
CREATE POLICY "wc2026_events_select_all" ON public.wc2026_event_predictions FOR SELECT USING (true);
CREATE POLICY "wc2026_consensus_select_all" ON public.wc2026_consensus_engine FOR SELECT USING (true);
CREATE POLICY "wc2026_perf_select_all" ON public.wc2026_ai_performance FOR SELECT USING (true);

-- Admin-only: logs
CREATE POLICY "wc2026_logs_admin_select" ON public.wc2026_agent_logs
FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Comportamento: dono ou admin
CREATE POLICY "wc2026_behavior_own_or_admin"
ON public.wc2026_user_behavior FOR SELECT
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "wc2026_behavior_insert_own"
ON public.wc2026_user_behavior FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Engagement: dono ou admin
CREATE POLICY "wc2026_engagement_own_or_admin"
ON public.wc2026_user_engagement FOR SELECT
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "wc2026_engagement_insert_own"
ON public.wc2026_user_engagement FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "wc2026_engagement_update_own"
ON public.wc2026_user_engagement FOR UPDATE
USING (auth.uid() = user_id);

-- Admin pode atualizar/inserir/deletar agentes (alternar ativo)
CREATE POLICY "wc2026_agents_admin_write"
ON public.wc2026_agents FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- =========================================================
-- Seed dos 15 agentes
-- =========================================================
INSERT INTO public.wc2026_agents (slug, name, role, description) VALUES
  ('tatico',       'Agente Tático',           'tactical',     'Lê formações, transições e duelos-chave.'),
  ('psicologico',  'Agente Psicológico',      'psychology',   'Avalia estado emocional e pressão sobre os times.'),
  ('fadiga',       'Agente de Fadiga',        'fatigue',      'Monitora carga física, viagens e descanso.'),
  ('climatico',    'Agente Climático',        'weather',      'Analisa clima, temperatura e impacto no jogo.'),
  ('mercado',      'Agente de Mercado',       'market',       'Interpreta movimentos de odds e consenso de mercado.'),
  ('escalacao',    'Agente de Escalação',     'lineup',       'Avalia escalações prováveis e desfalques.'),
  ('momentum',     'Agente de Momentum Ao Vivo','live_momentum','Mede pressão e momentum durante o jogo.'),
  ('arbitro',      'Agente de Árbitro',       'referee',      'Histórico do árbitro: cartões, pênaltis, perfil.'),
  ('narrativa',    'Agente de Narrativa',     'narrative',    'Constrói narrativa histórica e emocional do confronto.'),
  ('social',       'Agente Social/Torcida',   'social',       'Analisa torcida, ruído social e influência local.'),
  ('historico',    'Agente Histórico',        'historical',   'Cruza H2H, padrões históricos e estatísticas longas.'),
  ('surpresa',     'Agente de Surpresa',      'upset',        'Detecta cenários de zebra e padrões de surpresa.'),
  ('energia',      'Agente de Energia do Jogo','game_energy', 'Energia do confronto: intensidade esperada.'),
  ('eventos',      'Agente de Eventos',       'events',       'Previsão de eventos pontuais (gol cedo, cartão, etc).'),
  ('resumo',       'Agente de Resumo IA',     'summary',      'Sintetiza tudo em linguagem humana final.')
ON CONFLICT (slug) DO NOTHING;
