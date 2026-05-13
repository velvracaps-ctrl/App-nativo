-- Habilitar realtime para predictions (para live probabilities)
ALTER PUBLICATION supabase_realtime ADD TABLE public.predictions;

-- Criar tabela de badges/conquistas
CREATE TABLE public.badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT valid_requirement CHECK (requirement_type IN ('bets_total', 'win_rate', 'profit', 'roi', 'streak'))
);

-- Tabela de badges dos usuários
CREATE TABLE public.user_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

-- Enable RLS
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Badges são públicos"
  ON public.badges FOR SELECT
  USING (true);

CREATE POLICY "Usuários podem ver seus próprios badges"
  ON public.user_badges FOR SELECT
  USING (auth.uid() = user_id);

-- Índices
CREATE INDEX idx_user_badges_user_id ON public.user_badges(user_id);
CREATE INDEX idx_user_badges_badge_id ON public.user_badges(badge_id);

-- Inserir badges iniciais
INSERT INTO public.badges (name, description, icon, requirement_type, requirement_value) VALUES
('Iniciante', 'Primeira aposta virtual realizada', '🎯', 'bets_total', 1),
('Apostador', '10 apostas virtuais realizadas', '🎲', 'bets_total', 10),
('Veterano', '50 apostas virtuais realizadas', '⚡', 'bets_total', 50),
('Mestre', '100 apostas virtuais realizadas', '👑', 'bets_total', 100),
('Precisão', 'Taxa de acerto acima de 60%', '🎪', 'win_rate', 60),
('Campeão', 'Taxa de acerto acima de 70%', '🏆', 'win_rate', 70),
('Lenda', 'Taxa de acerto acima de 80%', '⭐', 'win_rate', 80),
('Lucrativo', 'Lucro total acima de $500', '💰', 'profit', 500),
('Investidor', 'ROI acima de 20%', '📈', 'roi', 20);