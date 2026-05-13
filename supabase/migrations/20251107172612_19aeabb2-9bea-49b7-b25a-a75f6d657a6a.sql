-- Criar tabela de batalhas
CREATE TABLE IF NOT EXISTS public.battles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_id UUID NOT NULL,
  opponent_id UUID,
  match_id UUID,
  challenger_prediction TEXT NOT NULL,
  opponent_prediction TEXT,
  stake_amount DECIMAL(10,2) NOT NULL DEFAULT 100,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'active', 'completed', 'cancelled')),
  winner_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE public.battles ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para batalhas
CREATE POLICY "Usuários podem ver batalhas que participam"
ON public.battles FOR SELECT
USING (
  auth.uid() = challenger_id OR 
  auth.uid() = opponent_id OR 
  status IN ('pending', 'active')
);

CREATE POLICY "Usuários podem criar batalhas"
ON public.battles FOR INSERT
WITH CHECK (auth.uid() = challenger_id);

CREATE POLICY "Usuários podem atualizar suas batalhas"
ON public.battles FOR UPDATE
USING (
  auth.uid() = challenger_id OR 
  auth.uid() = opponent_id
);

CREATE POLICY "Usuários podem deletar batalhas pendentes"
ON public.battles FOR DELETE
USING (
  auth.uid() = challenger_id AND 
  status = 'pending'
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_battles_challenger ON public.battles(challenger_id);
CREATE INDEX IF NOT EXISTS idx_battles_opponent ON public.battles(opponent_id);
CREATE INDEX IF NOT EXISTS idx_battles_status ON public.battles(status);
CREATE INDEX IF NOT EXISTS idx_battles_created_at ON public.battles(created_at DESC);