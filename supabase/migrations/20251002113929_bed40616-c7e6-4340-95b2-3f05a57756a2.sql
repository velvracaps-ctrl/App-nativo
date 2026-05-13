-- Tabela de banca virtual dos usuários
CREATE TABLE public.virtual_wallets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  balance NUMERIC NOT NULL DEFAULT 1000.00,
  initial_balance NUMERIC NOT NULL DEFAULT 1000.00,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Tabela de apostas virtuais
CREATE TABLE public.virtual_bets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  prediction_id UUID REFERENCES predictions(id) ON DELETE SET NULL,
  market_name TEXT NOT NULL,
  market_type TEXT NOT NULL,
  bet_amount NUMERIC NOT NULL,
  odds NUMERIC NOT NULL DEFAULT 1.5,
  potential_return NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  result TEXT,
  profit_loss NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  settled_at TIMESTAMP WITH TIME ZONE,
  CONSTRAINT valid_status CHECK (status IN ('pending', 'won', 'lost', 'void')),
  CONSTRAINT valid_result CHECK (result IS NULL OR result IN ('won', 'lost', 'void'))
);

-- Habilitar RLS
ALTER TABLE public.virtual_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_bets ENABLE ROW LEVEL SECURITY;

-- Políticas para virtual_wallets
CREATE POLICY "Usuários podem ver sua própria carteira"
  ON public.virtual_wallets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar sua própria carteira"
  ON public.virtual_wallets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Carteira é criada automaticamente no signup"
  ON public.virtual_wallets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Políticas para virtual_bets
CREATE POLICY "Usuários podem ver suas próprias apostas"
  ON public.virtual_bets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar apostas"
  ON public.virtual_bets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Função para criar carteira virtual automaticamente
CREATE OR REPLACE FUNCTION public.handle_new_user_wallet()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.virtual_wallets (user_id, balance, initial_balance)
  VALUES (NEW.id, 1000.00, 1000.00);
  RETURN NEW;
END;
$$;

-- Trigger para criar carteira automaticamente
CREATE TRIGGER on_auth_user_created_wallet
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_wallet();

-- Trigger para atualizar updated_at
CREATE TRIGGER update_virtual_wallets_updated_at
  BEFORE UPDATE ON public.virtual_wallets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Índices para performance
CREATE INDEX idx_virtual_bets_user_id ON public.virtual_bets(user_id);
CREATE INDEX idx_virtual_bets_match_id ON public.virtual_bets(match_id);
CREATE INDEX idx_virtual_bets_status ON public.virtual_bets(status);
CREATE INDEX idx_virtual_wallets_user_id ON public.virtual_wallets(user_id);