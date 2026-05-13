-- =====================================================
-- MARKETPLACE DE TIPSTERS - TABELAS PRINCIPAIS
-- =====================================================

-- Tabela de tipsters profissionais (extensão de profiles)
CREATE TABLE IF NOT EXISTS public.tipster_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  specialty TEXT NOT NULL,
  bio TEXT,
  price_monthly NUMERIC(10,2) NOT NULL,
  stripe_price_id TEXT,
  stripe_product_id TEXT,
  rating NUMERIC(3,2) DEFAULT 0,
  total_subscribers INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Tabela de assinaturas de tipsters
CREATE TABLE IF NOT EXISTS public.tipster_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipster_id UUID NOT NULL REFERENCES public.tipster_profiles(user_id) ON DELETE CASCADE,
  stripe_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ends_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(subscriber_id, tipster_id)
);

-- Tabela de pacotes de tips
CREATE TABLE IF NOT EXISTS public.tip_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  duration_days INTEGER NOT NULL,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  stripe_price_id TEXT,
  stripe_product_id TEXT,
  is_popular BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de compras de pacotes
CREATE TABLE IF NOT EXISTS public.package_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  package_id UUID NOT NULL REFERENCES public.tip_packages(id) ON DELETE CASCADE,
  stripe_payment_intent_id TEXT,
  amount_paid NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de mensagens entre usuários
CREATE TABLE IF NOT EXISTS public.user_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de posts da comunidade
CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  match_id UUID REFERENCES public.matches(id) ON DELETE SET NULL,
  prediction TEXT NOT NULL,
  confidence TEXT NOT NULL,
  reasoning TEXT,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de likes em posts
CREATE TABLE IF NOT EXISTS public.post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(post_id, user_id)
);

-- Tabela de comentários em posts
CREATE TABLE IF NOT EXISTS public.post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de avaliações de tipsters
CREATE TABLE IF NOT EXISTS public.tipster_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipster_id UUID NOT NULL REFERENCES public.tipster_profiles(user_id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(tipster_id, reviewer_id)
);

-- =====================================================
-- HABILITAR RLS (ROW LEVEL SECURITY)
-- =====================================================

ALTER TABLE public.tipster_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tipster_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tip_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tipster_reviews ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLÍTICAS RLS - TIPSTER PROFILES
-- =====================================================

CREATE POLICY "Perfis de tipsters são públicos"
ON public.tipster_profiles FOR SELECT
USING (true);

CREATE POLICY "Usuários podem criar seu perfil de tipster"
ON public.tipster_profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Tipsters podem atualizar seu próprio perfil"
ON public.tipster_profiles FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins podem gerenciar perfis de tipsters"
ON public.tipster_profiles FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- =====================================================
-- POLÍTICAS RLS - ASSINATURAS
-- =====================================================

CREATE POLICY "Usuários podem ver suas próprias assinaturas"
ON public.tipster_subscriptions FOR SELECT
USING (auth.uid() = subscriber_id OR auth.uid() = tipster_id);

CREATE POLICY "Usuários podem criar assinaturas"
ON public.tipster_subscriptions FOR INSERT
WITH CHECK (auth.uid() = subscriber_id);

CREATE POLICY "Usuários podem atualizar suas assinaturas"
ON public.tipster_subscriptions FOR UPDATE
USING (auth.uid() = subscriber_id)
WITH CHECK (auth.uid() = subscriber_id);

-- =====================================================
-- POLÍTICAS RLS - PACOTES
-- =====================================================

CREATE POLICY "Pacotes são públicos"
ON public.tip_packages FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins podem gerenciar pacotes"
ON public.tip_packages FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- =====================================================
-- POLÍTICAS RLS - COMPRAS DE PACOTES
-- =====================================================

CREATE POLICY "Usuários podem ver suas compras"
ON public.package_purchases FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem registrar compras"
ON public.package_purchases FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS RLS - MENSAGENS
-- =====================================================

CREATE POLICY "Usuários podem ver mensagens enviadas/recebidas"
ON public.user_messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Usuários podem enviar mensagens"
ON public.user_messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Destinatários podem marcar como lida"
ON public.user_messages FOR UPDATE
USING (auth.uid() = recipient_id)
WITH CHECK (auth.uid() = recipient_id);

-- =====================================================
-- POLÍTICAS RLS - POSTS DA COMUNIDADE
-- =====================================================

CREATE POLICY "Posts são públicos"
ON public.community_posts FOR SELECT
USING (true);

CREATE POLICY "Usuários podem criar posts"
ON public.community_posts FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem editar seus posts"
ON public.community_posts FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus posts"
ON public.community_posts FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS RLS - LIKES
-- =====================================================

CREATE POLICY "Likes são públicos"
ON public.post_likes FOR SELECT
USING (true);

CREATE POLICY "Usuários podem dar like"
ON public.post_likes FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem remover seu like"
ON public.post_likes FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS RLS - COMENTÁRIOS
-- =====================================================

CREATE POLICY "Comentários são públicos"
ON public.post_comments FOR SELECT
USING (true);

CREATE POLICY "Usuários podem comentar"
ON public.post_comments FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus comentários"
ON public.post_comments FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS RLS - AVALIAÇÕES
-- =====================================================

CREATE POLICY "Avaliações são públicas"
ON public.tipster_reviews FOR SELECT
USING (true);

CREATE POLICY "Usuários podem avaliar tipsters"
ON public.tipster_reviews FOR INSERT
WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Usuários podem atualizar suas avaliações"
ON public.tipster_reviews FOR UPDATE
USING (auth.uid() = reviewer_id)
WITH CHECK (auth.uid() = reviewer_id);

-- =====================================================
-- TRIGGERS PARA UPDATED_AT
-- =====================================================

CREATE TRIGGER update_tipster_profiles_updated_at
BEFORE UPDATE ON public.tipster_profiles
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_tipster_subscriptions_updated_at
BEFORE UPDATE ON public.tipster_subscriptions
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_tip_packages_updated_at
BEFORE UPDATE ON public.tip_packages
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_package_purchases_updated_at
BEFORE UPDATE ON public.package_purchases
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_community_posts_updated_at
BEFORE UPDATE ON public.community_posts
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- =====================================================
-- HABILITAR REALTIME PARA MENSAGENS E POSTS
-- =====================================================

ALTER TABLE public.user_messages REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_messages;

ALTER TABLE public.community_posts REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_posts;

ALTER TABLE public.post_likes REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.post_likes;

ALTER TABLE public.post_comments REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.post_comments;