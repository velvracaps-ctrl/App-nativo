-- ============================================
-- CORREÇÃO DE SEGURANÇA CRÍTICA v2
-- ============================================

-- 1. PROFILES: Proteger dados sensíveis
-- Primeiro remover TODAS as policies de SELECT existentes
DROP POLICY IF EXISTS "Perfis são públicos para visualização" ON public.profiles;
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Criar policy única e segura para SELECT
CREATE POLICY "Secure profile select"
ON public.profiles FOR SELECT
TO authenticated
USING (
  auth.uid() = id 
  OR public.has_role(auth.uid(), 'admin')
);

-- 2. WAITLIST: Proteger dados de leads
DROP POLICY IF EXISTS "Allow public email check" ON public.waitlist;
DROP POLICY IF EXISTS "Waitlist is public" ON public.waitlist;
DROP POLICY IF EXISTS "Only admins can view waitlist" ON public.waitlist;
DROP POLICY IF EXISTS "Anyone can join waitlist" ON public.waitlist;
DROP POLICY IF EXISTS "Allow public waitlist insert" ON public.waitlist;

-- Apenas admins podem ver waitlist
CREATE POLICY "Waitlist admin only select"
ON public.waitlist FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Manter INSERT público para cadastros
CREATE POLICY "Waitlist public insert"
ON public.waitlist FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- 3. USER_MESSAGES: Reforçar mutual follow
DROP POLICY IF EXISTS "Usuários podem ver mensagens enviadas/recebidas" ON public.user_messages;
DROP POLICY IF EXISTS "Users can view their messages" ON public.user_messages;
DROP POLICY IF EXISTS "Users can view own messages" ON public.user_messages;

CREATE POLICY "Secure messages select"
ON public.user_messages FOR SELECT
TO authenticated
USING (
  sender_id = auth.uid() 
  OR (
    recipient_id = auth.uid()
    AND public.check_mutual_follow(auth.uid(), sender_id)
  )
);

-- 4. VIRTUAL_WALLETS: Remover UPDATE direto do usuário
DROP POLICY IF EXISTS "Users can update their wallet" ON public.virtual_wallets;
DROP POLICY IF EXISTS "Usuários podem atualizar carteira" ON public.virtual_wallets;
DROP POLICY IF EXISTS "virtual_wallets_update_own" ON public.virtual_wallets;

-- Usuários NÃO podem mais atualizar suas carteiras diretamente
-- Apenas via edge functions com service role

-- 5. BATTLES: Restringir visualização
DROP POLICY IF EXISTS "Usuários podem ver batalhas que participam" ON public.battles;
DROP POLICY IF EXISTS "Users can view battles they participate in" ON public.battles;
DROP POLICY IF EXISTS "Anyone can view pending battles" ON public.battles;
DROP POLICY IF EXISTS "Participants can view their battles" ON public.battles;

CREATE POLICY "Secure battles select"
ON public.battles FOR SELECT
TO authenticated
USING (
  challenger_id = auth.uid() 
  OR opponent_id = auth.uid()
  OR (opponent_id IS NULL AND status = 'pending')
);

-- 6. TIPSTER_SUBSCRIPTIONS: Remover UPDATE direto
DROP POLICY IF EXISTS "Users can update own subscriptions" ON public.tipster_subscriptions;
DROP POLICY IF EXISTS "Subscribers can update their subscription" ON public.tipster_subscriptions;
DROP POLICY IF EXISTS "Usuários podem atualizar suas assinaturas" ON public.tipster_subscriptions;

-- Usuários NÃO podem mais atualizar assinaturas diretamente

-- 7. PACKAGE_PURCHASES: Remover INSERT direto (só via Stripe webhook)
DROP POLICY IF EXISTS "Users can create purchases" ON public.package_purchases;
DROP POLICY IF EXISTS "Usuários podem registrar compras" ON public.package_purchases;

-- Compras só são criadas via edge function com service role

-- 8. REFERRAL_CODES: Remover UPDATE (só trigger pode incrementar)
DROP POLICY IF EXISTS "Users can update own referral code" ON public.referral_codes;
DROP POLICY IF EXISTS "referral_codes_update_own" ON public.referral_codes;

-- 9. COMMUNITY_POSTS: Mostrar apenas aprovados
DROP POLICY IF EXISTS "Anyone can view posts" ON public.community_posts;
DROP POLICY IF EXISTS "Posts são públicos" ON public.community_posts;
DROP POLICY IF EXISTS "Posts são públicos para leaderboard" ON public.community_posts;
DROP POLICY IF EXISTS "View approved posts or own posts" ON public.community_posts;

CREATE POLICY "Secure community posts select"
ON public.community_posts FOR SELECT
TO authenticated
USING (
  validation_status = 'approved'
  OR user_id = auth.uid()
  OR public.has_role(auth.uid(), 'admin')
);

-- 10. USER_NOTIFICATIONS: Corrigir INSERT permissivo
DROP POLICY IF EXISTS "Sistema pode criar notificações via trigger" ON public.user_notifications;

-- Apenas sistema (via triggers/functions com SECURITY DEFINER) pode criar
-- Não há mais INSERT direto via client

-- 11. UNIQUE CONSTRAINTS para evitar duplicatas

-- Votos de sentimento
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'unique_user_sentiment_vote'
  ) THEN
    ALTER TABLE public.user_sentiment_votes 
    ADD CONSTRAINT unique_user_sentiment_vote 
    UNIQUE (user_id, match_id, market_type, market_name);
  END IF;
END $$;

-- Likes
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'unique_post_like'
  ) THEN
    ALTER TABLE public.post_likes 
    ADD CONSTRAINT unique_post_like 
    UNIQUE (post_id, user_id);
  END IF;
END $$;

-- Chat reactions
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'unique_chat_reaction'
  ) THEN
    ALTER TABLE public.chat_message_reactions 
    ADD CONSTRAINT unique_chat_reaction 
    UNIQUE (message_id, user_id, emoji);
  END IF;
END $$;