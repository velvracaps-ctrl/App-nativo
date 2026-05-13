-- Remover constraint antigo se existir
ALTER TABLE public.badges DROP CONSTRAINT IF EXISTS valid_requirement;
ALTER TABLE public.badges DROP CONSTRAINT IF EXISTS valid_requirement_type;

-- Criar novo constraint incluindo TODOS os tipos (antigos + novos)
ALTER TABLE public.badges 
ADD CONSTRAINT valid_requirement_type 
CHECK (requirement_type IN (
  'bets_total',
  'win_rate', 
  'profit',
  'roi',
  'bets_count', 
  'wins_count', 
  'win_streak', 
  'matches_viewed', 
  'favorites_count', 
  'chat_messages'
));

-- Tabela de mensagens de chat ao vivo
CREATE TABLE IF NOT EXISTS public.match_chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_match_chat_messages_match_id ON public.match_chat_messages(match_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_match_chat_messages_created_at ON public.match_chat_messages(created_at DESC);

ALTER TABLE public.match_chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Mensagens de chat são públicas" ON public.match_chat_messages;
CREATE POLICY "Mensagens de chat são públicas"
ON public.match_chat_messages FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Usuários autenticados podem enviar mensagens" ON public.match_chat_messages;
CREATE POLICY "Usuários autenticados podem enviar mensagens"
ON public.match_chat_messages FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Tabela de comparação de odds
CREATE TABLE IF NOT EXISTS public.bookmaker_odds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  prediction_id UUID NOT NULL REFERENCES public.predictions(id) ON DELETE CASCADE,
  bookmaker_name TEXT NOT NULL,
  bookmaker_logo TEXT,
  odds NUMERIC(6,2) NOT NULL,
  url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bookmaker_odds_prediction_id ON public.bookmaker_odds(prediction_id);
ALTER TABLE public.bookmaker_odds ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Odds de casas são públicas" ON public.bookmaker_odds;
CREATE POLICY "Odds de casas são públicas"
ON public.bookmaker_odds FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admins podem gerenciar odds de casas" ON public.bookmaker_odds;
CREATE POLICY "Admins podem gerenciar odds de casas"
ON public.bookmaker_odds FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Inserir novos badges
INSERT INTO public.badges (name, description, icon, requirement_type, requirement_value) VALUES
  ('Primeiro Passo', 'Fez sua primeira aposta virtual', '🎯', 'bets_count', 1),
  ('Apostador Iniciante', 'Fez 10 apostas virtuais', '🎲', 'bets_count', 10),
  ('Apostador Experiente', 'Fez 50 apostas virtuais', '🎰', 'bets_count', 50),
  ('Mestre das Apostas', 'Fez 100 apostas virtuais', '👑', 'bets_count', 100),
  ('Primeira Vitória', 'Ganhou sua primeira aposta', '🏆', 'wins_count', 1),
  ('Sequência de Vitórias', 'Ganhou 5 apostas seguidas', '🔥', 'win_streak', 5),
  ('Analista', 'Visualizou 20 partidas diferentes', '📊', 'matches_viewed', 20),
  ('Fã de Favoritos', 'Adicionou 10 favoritos', '❤️', 'favorites_count', 10),
  ('Ativo na Comunidade', 'Enviou 25 mensagens no chat', '💬', 'chat_messages', 25)
ON CONFLICT (name) DO NOTHING;

-- Atualizar políticas de user_badges
DROP POLICY IF EXISTS "Usuários podem ver seus próprios badges" ON public.user_badges;
CREATE POLICY "Usuários podem ver seus próprios badges"
ON public.user_badges FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Sistema pode atribuir badges" ON public.user_badges;
CREATE POLICY "Sistema pode atribuir badges"
ON public.user_badges FOR INSERT
WITH CHECK (true);