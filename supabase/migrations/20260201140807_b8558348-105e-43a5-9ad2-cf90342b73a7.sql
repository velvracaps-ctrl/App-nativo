-- Adicionar coluna bonus_points na tabela worldcup_badges
ALTER TABLE public.worldcup_badges 
ADD COLUMN IF NOT EXISTS bonus_points INTEGER DEFAULT 0;