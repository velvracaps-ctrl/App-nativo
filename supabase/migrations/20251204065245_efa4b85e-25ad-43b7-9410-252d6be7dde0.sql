-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Add unique constraint for accuracy_metrics upsert
ALTER TABLE public.accuracy_metrics 
DROP CONSTRAINT IF EXISTS accuracy_metrics_unique_key;

ALTER TABLE public.accuracy_metrics 
ADD CONSTRAINT accuracy_metrics_unique_key UNIQUE (metric_type, metric_key);