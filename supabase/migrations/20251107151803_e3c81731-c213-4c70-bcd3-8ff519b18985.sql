-- Corrigir políticas para virtual_wallets
-- O leaderboard precisa ver todos os wallets mas só os campos balance e user_id

-- Remover política antiga que ainda existe
DROP POLICY IF EXISTS "virtual_wallets_select_own" ON public.virtual_wallets;

-- Criar política correta para leaderboard público
CREATE POLICY "Wallets públicos para leaderboard" ON public.virtual_wallets
  FOR SELECT
  USING (true);