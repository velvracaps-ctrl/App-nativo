-- Tabela de favoritos
CREATE TABLE public.favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE,
  team_name TEXT,
  league_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, match_id),
  UNIQUE(user_id, team_name),
  UNIQUE(user_id, league_name)
);

-- RLS para favoritos
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seus próprios favoritos"
ON public.favorites FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar favoritos"
ON public.favorites FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus próprios favoritos"
ON public.favorites FOR DELETE
USING (auth.uid() = user_id);

-- Tabela de estatísticas das partidas
CREATE TABLE public.match_statistics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  
  -- Head to head
  home_wins INTEGER DEFAULT 0,
  away_wins INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  
  -- Forma recente (últimos 5 jogos) - formato: "WWLDL"
  home_recent_form TEXT,
  away_recent_form TEXT,
  
  -- Estatísticas gerais
  home_goals_scored_avg NUMERIC(4,2),
  home_goals_conceded_avg NUMERIC(4,2),
  away_goals_scored_avg NUMERIC(4,2),
  away_goals_conceded_avg NUMERIC(4,2),
  
  -- Lesões e suspensões
  home_injuries TEXT[],
  away_injuries TEXT[],
  home_suspensions TEXT[],
  away_suspensions TEXT[],
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  UNIQUE(match_id)
);

-- RLS para estatísticas (público)
ALTER TABLE public.match_statistics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Estatísticas são públicas"
ON public.match_statistics FOR SELECT
USING (true);

CREATE POLICY "Admins podem gerenciar estatísticas"
ON public.match_statistics FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));