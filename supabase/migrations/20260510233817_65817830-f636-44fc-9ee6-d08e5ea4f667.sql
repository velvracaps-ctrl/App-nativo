CREATE TABLE IF NOT EXISTS public.telegram_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);

ALTER TABLE public.telegram_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view telegram settings"
ON public.telegram_settings FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert telegram settings"
ON public.telegram_settings FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update telegram settings"
ON public.telegram_settings FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_telegram_settings_updated_at
BEFORE UPDATE ON public.telegram_settings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.telegram_settings (key, value) VALUES
  ('daily_filters', jsonb_build_object(
    'min_probability', 0.70,
    'allowed_categories', jsonb_build_array('premium','elite_value','recommended','exploratory'),
    'max_picks', 5
  )),
  ('live_filters', jsonb_build_object(
    'min_probability', 70,
    'allowed_categories', jsonb_build_array('premium','elite_value'),
    'max_picks', 3
  ))
ON CONFLICT (key) DO NOTHING;