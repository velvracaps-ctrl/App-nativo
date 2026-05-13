-- Criar tabela de partidas
CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  home_team TEXT NOT NULL,
  away_team TEXT NOT NULL,
  home_team_logo TEXT,
  away_team_logo TEXT,
  league TEXT NOT NULL,
  match_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('live', 'upcoming', 'finished')),
  venue TEXT,
  home_score INTEGER DEFAULT 0,
  away_score INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- Política: todos podem ver partidas
CREATE POLICY "Partidas são públicas"
  ON public.matches FOR SELECT
  USING (true);

-- Política: apenas admins podem criar/editar partidas
CREATE POLICY "Admins podem gerenciar partidas"
  ON public.matches FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Criar tabela de predições
CREATE TABLE public.predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE NOT NULL,
  market_type TEXT NOT NULL,
  market_name TEXT NOT NULL,
  probability DECIMAL(5,2) NOT NULL CHECK (probability >= 0 AND probability <= 100),
  odds DECIMAL(10,2),
  confidence_level TEXT NOT NULL CHECK (confidence_level IN ('Alta', 'Média', 'Baixa')),
  justification TEXT NOT NULL,
  is_premium BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

-- Política: predições free são públicas
CREATE POLICY "Predições free são públicas"
  ON public.predictions FOR SELECT
  USING (is_premium = false);

-- Política: predições premium apenas para usuários premium/elite
CREATE POLICY "Predições premium para assinantes"
  ON public.predictions FOR SELECT
  USING (
    is_premium = true AND (
      public.has_role(auth.uid(), 'premium') OR 
      public.has_role(auth.uid(), 'elite') OR
      public.has_role(auth.uid(), 'admin')
    )
  );

-- Política: apenas admins podem criar/editar predições
CREATE POLICY "Admins podem gerenciar predições"
  ON public.predictions FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Triggers para updated_at
CREATE TRIGGER set_updated_at_matches
  BEFORE UPDATE ON public.matches
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_predictions
  BEFORE UPDATE ON public.predictions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Índices para performance
CREATE INDEX idx_matches_date ON public.matches(match_date);
CREATE INDEX idx_matches_status ON public.matches(status);
CREATE INDEX idx_predictions_match ON public.predictions(match_id);
CREATE INDEX idx_predictions_premium ON public.predictions(is_premium);