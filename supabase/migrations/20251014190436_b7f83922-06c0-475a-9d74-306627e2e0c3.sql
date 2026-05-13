-- Tabela de Torneios/Desafios
CREATE TABLE public.tournaments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'weekly', -- weekly, monthly, custom
  mode TEXT NOT NULL DEFAULT 'best_roi', -- best_roi, highest_accuracy, zebra_master
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  prize_type TEXT NOT NULL DEFAULT 'premium_access', -- premium_access, badge, points
  prize_value TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_public BOOLEAN NOT NULL DEFAULT true,
  max_participants INTEGER,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de Participantes dos Torneios
CREATE TABLE public.tournament_participants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  total_bets INTEGER DEFAULT 0,
  won_bets INTEGER DEFAULT 0,
  roi NUMERIC DEFAULT 0,
  points NUMERIC DEFAULT 0,
  UNIQUE(tournament_id, user_id)
);

-- Tabela de Rankings dos Torneios
CREATE TABLE public.tournament_rankings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL,
  score NUMERIC NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(tournament_id, user_id)
);

-- Tabela de Sentimento da Comunidade por Partida
CREATE TABLE public.community_sentiment (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  market_type TEXT NOT NULL,
  market_name TEXT NOT NULL,
  total_votes INTEGER DEFAULT 0,
  optimistic_votes INTEGER DEFAULT 0,
  neutral_votes INTEGER DEFAULT 0,
  pessimistic_votes INTEGER DEFAULT 0,
  sentiment_score NUMERIC DEFAULT 0, -- -1 a 1
  momentum TEXT DEFAULT 'stable', -- rising, falling, stable
  last_calculated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(match_id, market_type, market_name)
);

-- Tabela de Heat Map de Apostas (agregação de apostas virtuais)
CREATE TABLE public.betting_heat_map (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  market_type TEXT NOT NULL,
  market_name TEXT NOT NULL,
  bet_count INTEGER DEFAULT 0,
  total_stake NUMERIC DEFAULT 0,
  avg_odds NUMERIC DEFAULT 0,
  consensus_percentage NUMERIC DEFAULT 0,
  trend TEXT DEFAULT 'stable', -- rising, falling, stable
  last_calculated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(match_id, market_type, market_name)
);

-- Tabela de Votos de Sentimento dos Usuários
CREATE TABLE public.user_sentiment_votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  market_type TEXT NOT NULL,
  market_name TEXT NOT NULL,
  sentiment TEXT NOT NULL, -- optimistic, neutral, pessimistic
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, match_id, market_type, market_name)
);

-- Enable RLS
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_sentiment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.betting_heat_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sentiment_votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies para Torneios
CREATE POLICY "Torneios públicos são visíveis" ON public.tournaments
  FOR SELECT USING (is_public = true OR created_by = auth.uid());

CREATE POLICY "Admins podem gerenciar torneios" ON public.tournaments
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Usuários podem criar torneios privados" ON public.tournaments
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- RLS Policies para Participantes
CREATE POLICY "Participantes são visíveis" ON public.tournament_participants
  FOR SELECT USING (true);

CREATE POLICY "Usuários podem participar" ON public.tournament_participants
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies para Rankings
CREATE POLICY "Rankings são públicos" ON public.tournament_rankings
  FOR SELECT USING (true);

-- RLS Policies para Sentimento
CREATE POLICY "Sentimento é público" ON public.community_sentiment
  FOR SELECT USING (true);

CREATE POLICY "Sistema atualiza sentimento" ON public.community_sentiment
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies para Heat Map
CREATE POLICY "Heat map é público" ON public.betting_heat_map
  FOR SELECT USING (true);

CREATE POLICY "Sistema atualiza heat map" ON public.betting_heat_map
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies para Votos de Sentimento
CREATE POLICY "Usuários podem votar" ON public.user_sentiment_votes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários veem seus votos" ON public.user_sentiment_votes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus votos" ON public.user_sentiment_votes
  FOR UPDATE USING (auth.uid() = user_id);

-- Triggers para updated_at
CREATE TRIGGER update_tournaments_updated_at
  BEFORE UPDATE ON public.tournaments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_community_sentiment_updated_at
  BEFORE UPDATE ON public.community_sentiment
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_betting_heat_map_updated_at
  BEFORE UPDATE ON public.betting_heat_map
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Função para calcular ranking do torneio
CREATE OR REPLACE FUNCTION public.calculate_tournament_ranking(tournament_id_param UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.tournament_rankings WHERE tournament_id = tournament_id_param;
  
  INSERT INTO public.tournament_rankings (tournament_id, user_id, rank, score)
  SELECT 
    tournament_id,
    user_id,
    ROW_NUMBER() OVER (ORDER BY points DESC, roi DESC) as rank,
    points as score
  FROM public.tournament_participants
  WHERE tournament_id = tournament_id_param
  ORDER BY points DESC, roi DESC;
END;
$$;

-- Função para atualizar heat map baseado em apostas virtuais
CREATE OR REPLACE FUNCTION public.update_betting_heat_map()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.betting_heat_map (
    match_id, 
    market_type, 
    market_name, 
    bet_count, 
    total_stake, 
    avg_odds,
    consensus_percentage
  )
  SELECT 
    NEW.match_id,
    NEW.market_type,
    NEW.market_name,
    COUNT(*),
    SUM(bet_amount),
    AVG(odds),
    (COUNT(*) * 100.0 / NULLIF((SELECT COUNT(*) FROM public.virtual_bets WHERE match_id = NEW.match_id), 0))
  FROM public.virtual_bets
  WHERE match_id = NEW.match_id 
    AND market_type = NEW.market_type 
    AND market_name = NEW.market_name
  GROUP BY match_id, market_type, market_name
  ON CONFLICT (match_id, market_type, market_name) 
  DO UPDATE SET
    bet_count = EXCLUDED.bet_count,
    total_stake = EXCLUDED.total_stake,
    avg_odds = EXCLUDED.avg_odds,
    consensus_percentage = EXCLUDED.consensus_percentage,
    last_calculated_at = now(),
    updated_at = now();
    
  RETURN NEW;
END;
$$;

-- Trigger para atualizar heat map quando aposta virtual é criada
CREATE TRIGGER update_heat_map_on_bet
  AFTER INSERT ON public.virtual_bets
  FOR EACH ROW EXECUTE FUNCTION public.update_betting_heat_map();

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.tournaments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.tournament_participants;
ALTER PUBLICATION supabase_realtime ADD TABLE public.tournament_rankings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_sentiment;
ALTER PUBLICATION supabase_realtime ADD TABLE public.betting_heat_map;