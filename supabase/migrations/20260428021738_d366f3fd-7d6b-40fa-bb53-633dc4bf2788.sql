-- Limpar validações falsas-negativas de Escanteios e Cartões
-- onde a partida finalizou mas as estatísticas reais nunca foram populadas (todos zeros).
-- Quando o fetch-match-statistics atualizado popular esses campos, o trigger
-- auto_validate_finished_match será re-acionado via update e revalidará corretamente.

DELETE FROM public.prediction_results pr
USING public.predictions p, public.matches m
WHERE pr.prediction_id = p.id
  AND pr.match_id = m.id
  AND m.status IN ('finished','FT','AET','PEN')
  AND (
    LOWER(p.market_name) LIKE '%escanteio%'
    OR LOWER(p.market_name) LIKE '%corner%'
    OR LOWER(p.market_name) LIKE '%cart%'
    OR LOWER(p.market_name) LIKE '%card%'
    OR LOWER(p.market_type) IN ('corners','escanteios','cards','cartoes')
  )
  AND COALESCE(m.corners_home, 0) = 0
  AND COALESCE(m.corners_away, 0) = 0
  AND COALESCE(m.yellow_cards_home, 0) = 0
  AND COALESCE(m.yellow_cards_away, 0) = 0
  AND COALESCE(m.red_cards_home, 0) = 0
  AND COALESCE(m.red_cards_away, 0) = 0;

-- Índice para acelerar a busca de partidas finalizadas sem stats reais
CREATE INDEX IF NOT EXISTS idx_matches_finished_no_stats
  ON public.matches (status, match_date DESC)
  WHERE status IN ('finished','FT','AET','PEN')
    AND (corners_home IS NULL OR corners_home = 0)
    AND (yellow_cards_home IS NULL OR yellow_cards_home = 0);