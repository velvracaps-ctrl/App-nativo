-- Tabela para armazenar tokens de push notification por usuário/dispositivo
CREATE TABLE IF NOT EXISTS public.push_tokens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  token TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  device_info JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_used_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (token)
);

CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id ON public.push_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_push_tokens_active ON public.push_tokens(user_id, is_active) WHERE is_active = true;

ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;

-- Usuários só veem/gerenciam seus próprios tokens
CREATE POLICY "Users can view their own push tokens"
ON public.push_tokens FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own push tokens"
ON public.push_tokens FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own push tokens"
ON public.push_tokens FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own push tokens"
ON public.push_tokens FOR DELETE
USING (auth.uid() = user_id);

-- Admins podem ver todos para fazer broadcast
CREATE POLICY "Admins can view all push tokens"
ON public.push_tokens FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Trigger updated_at
CREATE TRIGGER set_push_tokens_updated_at
BEFORE UPDATE ON public.push_tokens
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Tabela de log de envios (auditoria + retry)
CREATE TABLE IF NOT EXISTS public.push_notification_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  token TEXT NOT NULL,
  platform TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed','invalid_token')),
  provider_response JSONB,
  error TEXT,
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_push_log_user ON public.push_notification_log(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_push_log_status ON public.push_notification_log(status, created_at DESC);

ALTER TABLE public.push_notification_log ENABLE ROW LEVEL SECURITY;

-- Apenas admin vê o log
CREATE POLICY "Admins can view push notification log"
ON public.push_notification_log FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Função helper: pega tokens ativos de um conjunto de usuários
CREATE OR REPLACE FUNCTION public.get_active_push_tokens(p_user_ids UUID[])
RETURNS TABLE(user_id UUID, token TEXT, platform TEXT)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pt.user_id, pt.token, pt.platform
  FROM public.push_tokens pt
  WHERE pt.user_id = ANY(p_user_ids)
    AND pt.is_active = true;
$$;