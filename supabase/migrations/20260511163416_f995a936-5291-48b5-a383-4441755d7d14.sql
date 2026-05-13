
CREATE TABLE IF NOT EXISTS public.telegram_send_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint TEXT NOT NULL,
  chat_id TEXT,
  dedup_key TEXT,
  attempts INTEGER NOT NULL DEFAULT 1,
  status_code INTEGER,
  retry_after INTEGER,
  error_message TEXT NOT NULL,
  payload JSONB,
  resolved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_telegram_send_errors_created_at
  ON public.telegram_send_errors (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_telegram_send_errors_dedup
  ON public.telegram_send_errors (dedup_key);

ALTER TABLE public.telegram_send_errors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view telegram send errors"
  ON public.telegram_send_errors
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
