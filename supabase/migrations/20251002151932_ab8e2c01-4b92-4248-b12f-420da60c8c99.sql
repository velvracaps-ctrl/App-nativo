-- Adicionar constraint única para permitir upsert em predictions
-- Isso permite atualizar predições existentes automaticamente

-- Primeiro, remover duplicatas se existirem (manter a mais recente)
DELETE FROM predictions a USING predictions b
WHERE a.id < b.id 
AND a.match_id = b.match_id 
AND a.market_name = b.market_name;

-- Criar constraint única na combinação match_id + market_name
ALTER TABLE predictions 
ADD CONSTRAINT predictions_match_market_unique 
UNIQUE (match_id, market_name);

-- Criar índice para melhorar performance nas buscas
CREATE INDEX IF NOT EXISTS idx_predictions_match_market 
ON predictions(match_id, market_name);