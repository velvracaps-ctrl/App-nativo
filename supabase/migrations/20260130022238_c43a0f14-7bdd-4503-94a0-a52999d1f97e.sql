-- ============================================
-- CORREÇÕES FINAIS DE SEGURANÇA
-- ============================================

-- 1. WAITLIST INSERT: Adicionar validação básica
DROP POLICY IF EXISTS "Waitlist public insert" ON public.waitlist;

CREATE POLICY "Waitlist validated insert"
ON public.waitlist FOR INSERT
TO anon, authenticated
WITH CHECK (
  -- Email não pode ser nulo e deve ter formato válido
  email IS NOT NULL 
  AND email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  AND full_name IS NOT NULL
  AND LENGTH(full_name) > 2
);

-- 2. Criar função segura para notificações (já existem triggers)
-- As notificações são criadas por triggers SECURITY DEFINER, 
-- então não precisamos de policy INSERT para usuários comuns

-- 3. Remover a política INSERT permissiva que restou
DROP POLICY IF EXISTS "Usuários podem enviar mensagens" ON public.user_messages;

-- 4. Criar VIEW segura para perfis públicos (apenas dados não sensíveis)
-- A view public_profiles já existe, mas vamos garantir sua segurança
DROP VIEW IF EXISTS public.public_profiles;

CREATE VIEW public.public_profiles
WITH (security_invoker=on) AS
SELECT 
  p.id,
  p.username,
  CASE WHEN p.show_real_name THEN p.full_name ELSE NULL END as full_name,
  p.avatar_url,
  p.bio,
  p.favorite_team,
  p.is_verified,
  CASE WHEN p.show_stats THEN true ELSE false END as show_stats
FROM public.profiles p;

-- Grant acesso à view
GRANT SELECT ON public.public_profiles TO authenticated;
GRANT SELECT ON public.public_profiles TO anon;

-- 5. Função segura para buscar perfil público (evita bypass de RLS)
CREATE OR REPLACE FUNCTION public.get_public_profile(profile_user_id uuid)
RETURNS TABLE (
  id uuid,
  username text,
  full_name text,
  avatar_url text,
  bio text,
  favorite_team text,
  is_verified boolean,
  show_stats boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.id,
    p.username,
    CASE WHEN p.show_real_name THEN p.full_name ELSE NULL END,
    p.avatar_url,
    p.bio,
    p.favorite_team,
    p.is_verified,
    COALESCE(p.show_stats, true)
  FROM public.profiles p
  WHERE p.id = profile_user_id;
$$;