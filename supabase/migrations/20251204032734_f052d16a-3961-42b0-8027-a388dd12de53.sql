-- Adicionar constraint único para upsert de métricas de acurácia
ALTER TABLE public.accuracy_metrics 
ADD CONSTRAINT accuracy_metrics_type_key_unique UNIQUE (metric_type, metric_key);