
CREATE TABLE IF NOT EXISTS public.telegram_send_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint TEXT NOT NULL,
  mode TEXT,
  chat_id TEXT,
  dedup_key TEXT,
  success BOOLEAN NOT NULL,
  status_code INTEGER,
  attempts INTEGER NOT NULL DEFAULT 1,
  duration_ms INTEGER NOT NULL,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tg_send_metrics_created_at ON public.telegram_send_metrics (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tg_send_metrics_mode ON public.telegram_send_metrics (mode);
CREATE INDEX IF NOT EXISTS idx_tg_send_metrics_success ON public.telegram_send_metrics (success);

ALTER TABLE public.telegram_send_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view telegram send metrics"
  ON public.telegram_send_metrics
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.telegram_cron_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mode TEXT NOT NULL,
  trigger TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  duration_ms INTEGER,
  success BOOLEAN NOT NULL DEFAULT false,
  sent_count INTEGER NOT NULL DEFAULT 0,
  error_count INTEGER NOT NULL DEFAULT 0,
  skipped BOOLEAN NOT NULL DEFAULT false,
  skip_reason TEXT,
  error_message TEXT,
  result JSONB
);
CREATE INDEX IF NOT EXISTS idx_tg_cron_runs_started_at ON public.telegram_cron_runs (started_at DESC);
CREATE INDEX IF NOT EXISTS idx_tg_cron_runs_mode ON public.telegram_cron_runs (mode);

ALTER TABLE public.telegram_cron_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view telegram cron runs"
  ON public.telegram_cron_runs
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
