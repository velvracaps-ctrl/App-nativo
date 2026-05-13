-- Adicionar campos de tempo real aos jogos ao vivo
ALTER TABLE matches 
ADD COLUMN IF NOT EXISTS elapsed INTEGER DEFAULT NULL,
ADD COLUMN IF NOT EXISTS period TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS goals_home JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS goals_away JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS cards_home JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS cards_away JSONB DEFAULT '[]'::jsonb;

COMMENT ON COLUMN matches.elapsed IS 'Minuto atual do jogo (ex: 45, 67)';
COMMENT ON COLUMN matches.period IS 'Período do jogo: 1T, 2T, HT (intervalo), ET (prorrogação), P (pênaltis)';
COMMENT ON COLUMN matches.goals_home IS 'Array de gols do time da casa com minuto e jogador';
COMMENT ON COLUMN matches.goals_away IS 'Array de gols do time visitante com minuto e jogador';
COMMENT ON COLUMN matches.cards_home IS 'Array de cartões do time da casa';
COMMENT ON COLUMN matches.cards_away IS 'Array de cartões do time visitante';