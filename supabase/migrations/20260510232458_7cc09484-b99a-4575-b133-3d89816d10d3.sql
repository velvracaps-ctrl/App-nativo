
-- Channels catalog
CREATE TABLE public.telegram_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL CHECK (kind IN ('signals','vip','results','community')),
  chat_id TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  username TEXT,
  tier_required TEXT NOT NULL DEFAULT 'free' CHECK (tier_required IN ('free','premium','elite')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "channels read all" ON public.telegram_channels FOR SELECT USING (true);
CREATE POLICY "channels admin write" ON public.telegram_channels FOR ALL USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_telegram_channels_updated BEFORE UPDATE ON public.telegram_channels FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.telegram_channels (kind, chat_id, display_name, username, tier_required)
VALUES ('signals','-1003237997116','TIPSTERMAX Signals','tipstermaxia','free');

-- Telegram users (links app user <-> telegram account)
CREATE TABLE public.telegram_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL UNIQUE,
  app_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  username TEXT,
  first_name TEXT,
  language TEXT NOT NULL DEFAULT 'pt',
  tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free','premium','elite')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tg_users self read" ON public.telegram_users FOR SELECT USING (app_user_id = auth.uid() OR has_role(auth.uid(),'admin'));
CREATE POLICY "tg_users admin write" ON public.telegram_users FOR ALL USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_telegram_users_updated BEFORE UPDATE ON public.telegram_users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_tg_users_app_user ON public.telegram_users(app_user_id);

-- Preferences
CREATE TABLE public.telegram_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_user_id UUID NOT NULL REFERENCES public.telegram_users(id) ON DELETE CASCADE UNIQUE,
  leagues TEXT[] NOT NULL DEFAULT '{}',
  markets TEXT[] NOT NULL DEFAULT '{}',
  min_confidence INTEGER NOT NULL DEFAULT 70,
  frequency TEXT NOT NULL DEFAULT 'normal' CHECK (frequency IN ('low','normal','high')),
  elite_only BOOLEAN NOT NULL DEFAULT false,
  live_alerts BOOLEAN NOT NULL DEFAULT true,
  result_alerts BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tg_prefs admin" ON public.telegram_preferences FOR ALL USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "tg_prefs self read" ON public.telegram_preferences FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.telegram_users tu WHERE tu.id = telegram_user_id AND tu.app_user_id = auth.uid())
);
CREATE TRIGGER trg_telegram_prefs_updated BEFORE UPDATE ON public.telegram_preferences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Message queue
CREATE TABLE public.telegram_message_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_kind TEXT NOT NULL CHECK (channel_kind IN ('signals','vip','results','community')),
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','scheduled','sent','failed','cancelled')),
  scheduled_for TIMESTAMPTZ,
  approved_by UUID REFERENCES auth.users(id),
  sent_at TIMESTAMPTZ,
  message_id BIGINT,
  error TEXT,
  dedup_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_message_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tg_queue admin" ON public.telegram_message_queue FOR ALL USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_telegram_queue_updated BEFORE UPDATE ON public.telegram_message_queue FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_tg_queue_status_sched ON public.telegram_message_queue(status, scheduled_for);

-- Signal history
CREATE TABLE public.telegram_signal_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id UUID REFERENCES public.predictions(id) ON DELETE SET NULL,
  match_id UUID REFERENCES public.matches(id) ON DELETE SET NULL,
  channel_kind TEXT NOT NULL,
  chat_id TEXT NOT NULL,
  message_id BIGINT,
  oracle_consensus JSONB,
  payload JSONB,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_signal_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tg_history read all" ON public.telegram_signal_history FOR SELECT USING (true);
CREATE POLICY "tg_history admin write" ON public.telegram_signal_history FOR ALL USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE INDEX idx_tg_history_prediction ON public.telegram_signal_history(prediction_id);
CREATE INDEX idx_tg_history_sent_at ON public.telegram_signal_history(sent_at DESC);

-- Engagement
CREATE TABLE public.telegram_engagement (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id BIGINT NOT NULL,
  chat_id TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  reactions JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_engagement ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tg_engagement read all" ON public.telegram_engagement FOR SELECT USING (true);
CREATE POLICY "tg_engagement admin write" ON public.telegram_engagement FOR ALL USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE UNIQUE INDEX idx_tg_engagement_msg ON public.telegram_engagement(chat_id, message_id);

-- Conversion events
CREATE TABLE public.telegram_conversion_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_user_id UUID REFERENCES public.telegram_users(id) ON DELETE SET NULL,
  app_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  event TEXT NOT NULL,
  campaign TEXT,
  value NUMERIC,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_conversion_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tg_conv admin" ON public.telegram_conversion_events FOR ALL USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "tg_conv insert all" ON public.telegram_conversion_events FOR INSERT WITH CHECK (true);
CREATE INDEX idx_tg_conv_created ON public.telegram_conversion_events(created_at DESC);

-- Campaigns
CREATE TABLE public.telegram_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  schedule_cron TEXT,
  template JSONB NOT NULL,
  segment JSONB,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','paused','archived')),
  last_run_at TIMESTAMPTZ,
  next_run_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tg_campaigns admin" ON public.telegram_campaigns FOR ALL USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_telegram_campaigns_updated BEFORE UPDATE ON public.telegram_campaigns FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
