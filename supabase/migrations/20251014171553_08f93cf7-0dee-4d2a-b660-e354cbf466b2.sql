-- Tabela para sistema de seguir tipsters
CREATE TABLE IF NOT EXISTS public.tipster_followers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipster_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(follower_id, tipster_id)
);

-- Enable RLS
ALTER TABLE public.tipster_followers ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Usuários podem seguir tipsters"
ON public.tipster_followers
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Usuários podem deixar de seguir"
ON public.tipster_followers
FOR DELETE
TO authenticated
USING (auth.uid() = follower_id);

CREATE POLICY "Seguidores são públicos"
ON public.tipster_followers
FOR SELECT
TO authenticated
USING (true);

-- Índices para performance
CREATE INDEX idx_tipster_followers_follower ON public.tipster_followers(follower_id);
CREATE INDEX idx_tipster_followers_tipster ON public.tipster_followers(tipster_id);