
-- =============================================
-- MODO COPA 2026 - INFRAESTRUTURA DE BANCO
-- =============================================

-- 1. TABELA DE SELEÇÕES (48 times)
CREATE TABLE public.worldcup_teams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  flag_emoji TEXT NOT NULL,
  group_letter TEXT,
  fifa_ranking INTEGER,
  continent TEXT,
  is_host BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. TABELA DE PARTIDAS DA COPA
CREATE TABLE public.worldcup_matches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  home_team_id UUID REFERENCES public.worldcup_teams(id),
  away_team_id UUID REFERENCES public.worldcup_teams(id),
  match_date TIMESTAMP WITH TIME ZONE NOT NULL,
  venue TEXT,
  city TEXT,
  stage TEXT NOT NULL DEFAULT 'groups', -- groups, round32, round16, quarter, semi, third_place, final
  group_letter TEXT,
  home_score INTEGER,
  away_score INTEGER,
  status TEXT NOT NULL DEFAULT 'scheduled', -- scheduled, live, finished, postponed
  match_number INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. PALPITES DOS USUÁRIOS PARA PARTIDAS
CREATE TABLE public.worldcup_predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  match_id UUID NOT NULL REFERENCES public.worldcup_matches(id) ON DELETE CASCADE,
  home_score INTEGER NOT NULL,
  away_score INTEGER NOT NULL,
  coins_wagered INTEGER NOT NULL DEFAULT 0,
  points_earned INTEGER DEFAULT 0,
  is_correct BOOLEAN,
  is_exact BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, match_id)
);

-- 4. BOLÃO DO CAMPEÃO
CREATE TABLE public.worldcup_champion_bets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  team_id UUID NOT NULL REFERENCES public.worldcup_teams(id),
  coins_wagered INTEGER NOT NULL DEFAULT 100,
  odds_at_bet NUMERIC NOT NULL DEFAULT 1.0,
  status TEXT NOT NULL DEFAULT 'active', -- active, won, lost
  payout INTEGER DEFAULT 0,
  placed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  settled_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id)
);

-- 5. RANKING DA COPA
CREATE TABLE public.worldcup_rankings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  total_points INTEGER NOT NULL DEFAULT 0,
  correct_predictions INTEGER NOT NULL DEFAULT 0,
  exact_predictions INTEGER NOT NULL DEFAULT 0,
  total_predictions INTEGER NOT NULL DEFAULT 0,
  accuracy_rate NUMERIC DEFAULT 0,
  coins_won INTEGER NOT NULL DEFAULT 0,
  coins_lost INTEGER NOT NULL DEFAULT 0,
  current_rank INTEGER,
  best_rank INTEGER,
  streak INTEGER DEFAULT 0,
  max_streak INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. BADGES EXCLUSIVOS DA COPA
CREATE TABLE public.worldcup_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  requirement_type TEXT NOT NULL, -- exact_predictions, correct_predictions, streak, champion_bet, participation, special
  requirement_value INTEGER NOT NULL DEFAULT 1,
  rarity TEXT NOT NULL DEFAULT 'common', -- common, rare, epic, legendary
  points_bonus INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 7. BADGES CONQUISTADOS PELOS USUÁRIOS
CREATE TABLE public.worldcup_user_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  badge_id UUID NOT NULL REFERENCES public.worldcup_badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  match_id UUID REFERENCES public.worldcup_matches(id),
  UNIQUE(user_id, badge_id)
);

-- =============================================
-- ÍNDICES PARA PERFORMANCE
-- =============================================

CREATE INDEX idx_worldcup_matches_date ON public.worldcup_matches(match_date);
CREATE INDEX idx_worldcup_matches_stage ON public.worldcup_matches(stage);
CREATE INDEX idx_worldcup_matches_status ON public.worldcup_matches(status);
CREATE INDEX idx_worldcup_predictions_user ON public.worldcup_predictions(user_id);
CREATE INDEX idx_worldcup_predictions_match ON public.worldcup_predictions(match_id);
CREATE INDEX idx_worldcup_rankings_points ON public.worldcup_rankings(total_points DESC);
CREATE INDEX idx_worldcup_rankings_rank ON public.worldcup_rankings(current_rank);
CREATE INDEX idx_worldcup_champion_bets_user ON public.worldcup_champion_bets(user_id);
CREATE INDEX idx_worldcup_user_badges_user ON public.worldcup_user_badges(user_id);

-- =============================================
-- HABILITAR RLS
-- =============================================

ALTER TABLE public.worldcup_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_champion_bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worldcup_user_badges ENABLE ROW LEVEL SECURITY;

-- =============================================
-- POLÍTICAS RLS
-- =============================================

-- Teams: público para leitura
CREATE POLICY "worldcup_teams_public_read" ON public.worldcup_teams
  FOR SELECT USING (true);

CREATE POLICY "worldcup_teams_admin_all" ON public.worldcup_teams
  FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Matches: público para leitura
CREATE POLICY "worldcup_matches_public_read" ON public.worldcup_matches
  FOR SELECT USING (true);

CREATE POLICY "worldcup_matches_admin_all" ON public.worldcup_matches
  FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Predictions: usuário vê/edita as suas
CREATE POLICY "worldcup_predictions_select_own" ON public.worldcup_predictions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "worldcup_predictions_insert_own" ON public.worldcup_predictions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "worldcup_predictions_update_own" ON public.worldcup_predictions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "worldcup_predictions_admin_all" ON public.worldcup_predictions
  FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Champion Bets: usuário vê/edita a sua
CREATE POLICY "worldcup_champion_bets_select_own" ON public.worldcup_champion_bets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "worldcup_champion_bets_insert_own" ON public.worldcup_champion_bets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "worldcup_champion_bets_update_own" ON public.worldcup_champion_bets
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "worldcup_champion_bets_admin_all" ON public.worldcup_champion_bets
  FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Rankings: público para leitura (leaderboard)
CREATE POLICY "worldcup_rankings_public_read" ON public.worldcup_rankings
  FOR SELECT USING (true);

CREATE POLICY "worldcup_rankings_admin_all" ON public.worldcup_rankings
  FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Badges: público para leitura
CREATE POLICY "worldcup_badges_public_read" ON public.worldcup_badges
  FOR SELECT USING (true);

CREATE POLICY "worldcup_badges_admin_all" ON public.worldcup_badges
  FOR ALL USING (has_role(auth.uid(), 'admin'));

-- User Badges: público para leitura
CREATE POLICY "worldcup_user_badges_public_read" ON public.worldcup_user_badges
  FOR SELECT USING (true);

CREATE POLICY "worldcup_user_badges_insert_system" ON public.worldcup_user_badges
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "worldcup_user_badges_admin_all" ON public.worldcup_user_badges
  FOR ALL USING (has_role(auth.uid(), 'admin'));

-- =============================================
-- TRIGGER PARA UPDATED_AT
-- =============================================

CREATE TRIGGER update_worldcup_matches_updated_at
  BEFORE UPDATE ON public.worldcup_matches
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_worldcup_predictions_updated_at
  BEFORE UPDATE ON public.worldcup_predictions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_worldcup_rankings_updated_at
  BEFORE UPDATE ON public.worldcup_rankings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- DADOS INICIAIS: BADGES DA COPA 2026
-- =============================================

INSERT INTO public.worldcup_badges (name, description, icon, requirement_type, requirement_value, rarity, points_bonus) VALUES
  ('Primeiro Palpite', 'Fez seu primeiro palpite na Copa 2026', '⚽', 'participation', 1, 'common', 10),
  ('Vidente', 'Acertou 5 resultados exatos (placar)', '🔮', 'exact_predictions', 5, 'rare', 50),
  ('Nostradamus', 'Acertou 10 resultados exatos', '🧙', 'exact_predictions', 10, 'epic', 100),
  ('Sequência de Ouro', 'Acertou 5 jogos seguidos', '🔥', 'streak', 5, 'rare', 75),
  ('Imbatível', 'Acertou 10 jogos seguidos', '💎', 'streak', 10, 'legendary', 200),
  ('48 Nações', 'Fez palpites em jogos de 48 times diferentes', '🌍', 'special', 48, 'epic', 150),
  ('Aposta Certeira', 'Acertou o campeão no bolão', '🏆', 'champion_bet', 1, 'legendary', 500),
  ('Maratonista', 'Fez palpites em todos os jogos da fase de grupos', '🏃', 'participation', 48, 'rare', 100),
  ('Especialista em Mata-Mata', 'Acertou 10 jogos de mata-mata', '⚔️', 'correct_predictions', 10, 'epic', 150),
  ('Finalista', 'Acertou o resultado da final', '🥇', 'special', 1, 'legendary', 300),
  ('Analista', 'Fez 30 palpites com mais de 50% de acerto', '📊', 'correct_predictions', 30, 'rare', 80),
  ('Lenda da Copa', 'Top 10 no ranking final', '👑', 'special', 10, 'legendary', 1000);
