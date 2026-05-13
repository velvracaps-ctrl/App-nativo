-- Tabela de notificações do usuário
CREATE TABLE public.user_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('match_starting', 'probability_change', 'bet_result', 'system')),
  match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Índices para performance
CREATE INDEX idx_user_notifications_user_id ON public.user_notifications(user_id);
CREATE INDEX idx_user_notifications_created_at ON public.user_notifications(created_at DESC);

-- RLS para notificações
ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver suas próprias notificações"
ON public.user_notifications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias notificações"
ON public.user_notifications FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Sistema pode criar notificações"
ON public.user_notifications FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Tabela de preferências de notificação
CREATE TABLE public.notification_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  match_starting BOOLEAN NOT NULL DEFAULT true,
  probability_change BOOLEAN NOT NULL DEFAULT true,
  bet_results BOOLEAN NOT NULL DEFAULT true,
  system_updates BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS para preferências
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver suas próprias preferências"
ON public.notification_preferences FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias preferências"
ON public.notification_preferences FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar suas próprias preferências"
ON public.notification_preferences FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Tabela de histórico de odds (para gráficos de tendência)
CREATE TABLE public.odds_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  prediction_id UUID NOT NULL REFERENCES public.predictions(id) ON DELETE CASCADE,
  odds NUMERIC(6,2) NOT NULL,
  probability NUMERIC(5,4) NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Índice para consultas rápidas
CREATE INDEX idx_odds_history_prediction_id ON public.odds_history(prediction_id, recorded_at DESC);

-- RLS para histórico de odds (público)
ALTER TABLE public.odds_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Histórico de odds é público"
ON public.odds_history FOR SELECT
USING (true);

CREATE POLICY "Admins podem gerenciar histórico de odds"
ON public.odds_history FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Tabela de tutorial/onboarding
CREATE TABLE public.user_onboarding (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  completed_steps TEXT[] NOT NULL DEFAULT '{}',
  tutorial_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS para onboarding
ALTER TABLE public.user_onboarding ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seu próprio onboarding"
ON public.user_onboarding FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seu próprio onboarding"
ON public.user_onboarding FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar seu próprio onboarding"
ON public.user_onboarding FOR INSERT
WITH CHECK (auth.uid() = user_id);