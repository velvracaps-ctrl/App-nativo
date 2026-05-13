
CREATE TABLE IF NOT EXISTS public.telegram_broadcasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL, -- 'daily' | 'live' | 'result' | 'manual'
  dedup_key text NOT NULL UNIQUE,
  message_id bigint,
  chat_id text,
  payload jsonb,
  sent_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_telegram_broadcasts_kind_sent
  ON public.telegram_broadcasts (kind, sent_at DESC);

ALTER TABLE public.telegram_broadcasts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view telegram broadcasts"
  ON public.telegram_broadcasts
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
