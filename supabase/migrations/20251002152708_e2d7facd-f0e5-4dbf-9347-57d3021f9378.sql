-- Criar cron job para executar a orquestração automaticamente a cada 5 minutos
-- Sistema totalmente autônomo que roda sozinho

-- Habilitar extensão pg_cron se ainda não estiver habilitada
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Criar job que roda a cada 5 minutos
-- Busca jogos da API + Analisa todos com IA + Gera alertas premium
SELECT cron.schedule(
  'orchestrator-auto-run',
  '*/5 * * * *', -- A cada 5 minutos
  $$
  SELECT
    net.http_post(
      url:='https://bkrhvaeifjofsetacoan.supabase.co/functions/v1/orchestrator',
      headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrcmh2YWVpZmpvZnNldGFjb2FuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzNTY1NDgsImV4cCI6MjA3NDkzMjU0OH0.zRGgPIwahFpXejKpmeu7yecjbOJHv_jZBrHgRdY6WYk"}'::jsonb,
      body:='{}'::jsonb
    ) as request_id;
  $$
);
