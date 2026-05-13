-- Garantir que matches e predictions têm REPLICA IDENTITY FULL para realtime completo
ALTER TABLE public.matches REPLICA IDENTITY FULL;
ALTER TABLE public.predictions REPLICA IDENTITY FULL;