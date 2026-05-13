
-- Apagar prediction_results de jogos suspeitos (0-0 finalizados que provavelmente são bug de sync)
DELETE FROM public.prediction_results pr
USING public.matches m
WHERE pr.match_id = m.id
  AND m.home_score = 0 
  AND m.away_score = 0
  AND m.status IN ('finished','FT','AET','PEN')
  -- Apenas suspeitos: jogos antigos sem stats de escanteios/cartões = não foi sync real
  AND COALESCE(m.corners_home,0) = 0
  AND COALESCE(m.corners_away,0) = 0
  AND COALESCE(m.shots_home,0) = 0
  AND COALESCE(m.shots_away,0) = 0;

-- Reverter status para "upcoming" para forçar re-sync correto na próxima rodada
UPDATE public.matches
SET status = 'upcoming',
    home_score = NULL,
    away_score = NULL,
    updated_at = now()
WHERE home_score = 0 
  AND away_score = 0
  AND status IN ('finished','FT','AET','PEN')
  AND COALESCE(corners_home,0) = 0
  AND COALESCE(corners_away,0) = 0
  AND COALESCE(shots_home,0) = 0
  AND COALESCE(shots_away,0) = 0;

-- Recalcular métricas
SELECT public.recalculate_accuracy_metrics();
