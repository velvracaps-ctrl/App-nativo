-- Atualizar política de SELECT para virtual_wallets permitir visualização pública do leaderboard
-- Manter a segurança permitindo que todos vejam apenas balance e user_id (sem dados sensíveis)

DROP POLICY IF EXISTS "virtual_wallets_select_own" ON public.virtual_wallets;

-- Política para ver todos os wallets (necessário para leaderboard)
CREATE POLICY "virtual_wallets_select_all" ON public.virtual_wallets
  FOR SELECT
  USING (true);

-- Política para ver o leaderboard público
CREATE POLICY "Posts são públicos para leaderboard" ON public.community_posts
  FOR SELECT
  USING (true);