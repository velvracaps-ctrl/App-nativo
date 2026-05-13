
CREATE TABLE IF NOT EXISTS public.telegram_daily_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_date DATE NOT NULL,
  theme TEXT NOT NULL,
  slot_hour INTEGER NOT NULL,
  image_prompt TEXT,
  image_url TEXT,
  caption TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  telegram_message_id BIGINT,
  telegram_chat_id TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at TIMESTAMPTZ,
  CONSTRAINT telegram_daily_cards_unique_theme_day UNIQUE (card_date, theme)
);

CREATE INDEX IF NOT EXISTS idx_tg_daily_cards_date ON public.telegram_daily_cards (card_date DESC);
CREATE INDEX IF NOT EXISTS idx_tg_daily_cards_status ON public.telegram_daily_cards (status);

ALTER TABLE public.telegram_daily_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view telegram daily cards"
  ON public.telegram_daily_cards
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
