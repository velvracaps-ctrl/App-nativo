
-- Remover job antigo se existir
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'recalculate-advanced-metrics-daily') THEN
    PERFORM cron.unschedule('recalculate-advanced-metrics-daily');
  END IF;
END $$;

-- Agendar diário 03:00 UTC
SELECT cron.schedule(
  'recalculate-advanced-metrics-daily',
  '0 3 * * *',
  $$ SELECT public.recalculate_advanced_metrics(); $$
);
