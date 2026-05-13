-- Adicionar constraint única para evitar duplicatas de partidas
-- Isso permite o upsert funcionar corretamente

ALTER TABLE public.matches 
ADD CONSTRAINT matches_unique_game 
UNIQUE (home_team, away_team, match_date);