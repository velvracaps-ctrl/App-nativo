
ALTER TABLE public.telegram_channels
  ADD COLUMN IF NOT EXISTS is_default boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'pt-BR';

INSERT INTO public.telegram_channels (chat_id, display_name, kind, tier_required, is_default, is_active)
VALUES ('@tipstermaxia', 'TipsterMax Oficial', 'signals', 'free', true, true)
ON CONFLICT (chat_id) DO UPDATE SET is_default = true, is_active = true;

CREATE TABLE IF NOT EXISTS public.telegram_mix_presets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  league_ids uuid[] NOT NULL DEFAULT '{}',
  market_types text[] NOT NULL DEFAULT ARRAY['gols','escanteios','btts','dupla_chance','resultado'],
  total_picks integer NOT NULL DEFAULT 7 CHECK (total_picks BETWEEN 1 AND 20),
  max_per_league integer NOT NULL DEFAULT 2 CHECK (max_per_league BETWEEN 1 AND 5),
  min_probability numeric NOT NULL DEFAULT 0.65 CHECK (min_probability BETWEEN 0.4 AND 0.95),
  min_odds numeric DEFAULT 1.10 CHECK (min_odds >= 1.01),
  max_odds numeric DEFAULT 5.00 CHECK (max_odds <= 30),
  time_window_hours integer NOT NULL DEFAULT 24 CHECK (time_window_hours BETWEEN 1 AND 168),
  risk_mix jsonb NOT NULL DEFAULT '{"seguros": 4, "moderados": 2, "agressivos": 1}'::jsonb,
  target_channels text[] NOT NULL DEFAULT ARRAY['@tipstermaxia'],
  schedule_cron text,
  next_run_at timestamptz,
  last_run_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mix_presets_active ON public.telegram_mix_presets (is_active, next_run_at);

ALTER TABLE public.telegram_mix_presets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage mix_presets" ON public.telegram_mix_presets;
CREATE POLICY "Admins manage mix_presets"
  ON public.telegram_mix_presets FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Service role manages mix_presets" ON public.telegram_mix_presets;
CREATE POLICY "Service role manages mix_presets"
  ON public.telegram_mix_presets FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP TRIGGER IF EXISTS trg_mix_presets_updated ON public.telegram_mix_presets;
CREATE TRIGGER trg_mix_presets_updated
  BEFORE UPDATE ON public.telegram_mix_presets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.telegram_mix_broadcasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  preset_id uuid REFERENCES public.telegram_mix_presets(id) ON DELETE SET NULL,
  preset_name text,
  picks jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_picks integer NOT NULL DEFAULT 0,
  chat_id text,
  telegram_message_id bigint,
  result_status text NOT NULL DEFAULT 'pending' CHECK (result_status IN ('pending','green','red','partial','void')),
  picks_won integer NOT NULL DEFAULT 0,
  picks_lost integer NOT NULL DEFAULT 0,
  picks_pending integer NOT NULL DEFAULT 0,
  roi_pct numeric,
  combined_odds numeric,
  sent_at timestamptz NOT NULL DEFAULT now(),
  validated_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_mix_broadcasts_status ON public.telegram_mix_broadcasts (result_status, sent_at DESC);
CREATE INDEX IF NOT EXISTS idx_mix_broadcasts_preset ON public.telegram_mix_broadcasts (preset_id, sent_at DESC);

ALTER TABLE public.telegram_mix_broadcasts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins view mix_broadcasts" ON public.telegram_mix_broadcasts;
CREATE POLICY "Admins view mix_broadcasts"
  ON public.telegram_mix_broadcasts FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Service role manages mix_broadcasts" ON public.telegram_mix_broadcasts;
CREATE POLICY "Service role manages mix_broadcasts"
  ON public.telegram_mix_broadcasts FOR ALL TO service_role
  USING (true) WITH CHECK (true);
