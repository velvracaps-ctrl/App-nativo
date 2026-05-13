
-- Adicionar campos de estatísticas à tabela matches
ALTER TABLE public.matches 
ADD COLUMN IF NOT EXISTS corners_home integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS corners_away integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS shots_home integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS shots_away integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS shots_on_target_home integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS shots_on_target_away integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS possession_home integer DEFAULT 50,
ADD COLUMN IF NOT EXISTS possession_away integer DEFAULT 50,
ADD COLUMN IF NOT EXISTS fouls_home integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS fouls_away integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS offsides_home integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS offsides_away integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS yellow_cards_home integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS yellow_cards_away integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS red_cards_home integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS red_cards_away integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS fixture_id bigint UNIQUE;

-- Criar índice para busca rápida por fixture_id
CREATE INDEX IF NOT EXISTS idx_matches_fixture_id ON public.matches(fixture_id);
