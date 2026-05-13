-- Habilitar extensões necessárias para CRON jobs
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Remover job existente se houver (evitar duplicatas)
SELECT cron.unschedule('orchestrator-hourly') WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'orchestrator-hourly'
);

-- Criar CRON job para executar orchestrator a cada hora
SELECT cron.schedule(
  'orchestrator-hourly',
  '0 * * * *', -- A cada hora no minuto 0
  $$
  SELECT
    net.http_post(
      url := 'https://bkrhvaeifjofsetacoan.supabase.co/functions/v1/orchestrator',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrcmh2YWVpZmpvZnNldGFjb2FuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzNTY1NDgsImV4cCI6MjA3NDkzMjU0OH0.zRGgPIwahFpXejKpmeu7yecjbOJHv_jZBrHgRdY6WYk"}'::jsonb,
      body := '{"source": "cron"}'::jsonb
    ) AS request_id;
  $$
);