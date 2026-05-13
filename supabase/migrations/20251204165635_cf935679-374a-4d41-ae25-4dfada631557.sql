-- Adicionar constraint unique na prediction_results
ALTER TABLE prediction_results 
  DROP CONSTRAINT IF EXISTS prediction_results_prediction_id_key;
ALTER TABLE prediction_results 
  ADD CONSTRAINT prediction_results_prediction_id_key UNIQUE (prediction_id);

-- Trigger para validar predições automaticamente quando jogo finaliza
CREATE OR REPLACE FUNCTION public.auto_validate_finished_match()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_prediction RECORD;
  v_actual_result BOOLEAN;
  v_total_goals INTEGER;
BEGIN
  -- Só executar quando status muda para finalizado
  IF NEW.status IN ('FT', 'AET', 'PEN') AND OLD.status NOT IN ('FT', 'AET', 'PEN') THEN
    
    v_total_goals := COALESCE(NEW.home_score, 0) + COALESCE(NEW.away_score, 0);
    
    FOR v_prediction IN 
      SELECT * FROM predictions WHERE match_id = NEW.id
    LOOP
      v_actual_result := CASE
        WHEN v_prediction.market_name = 'Vitória Casa' THEN NEW.home_score > NEW.away_score
        WHEN v_prediction.market_name = 'Vitória Fora' THEN NEW.away_score > NEW.home_score
        WHEN v_prediction.market_name = 'Empate' THEN NEW.home_score = NEW.away_score
        WHEN v_prediction.market_name = 'Mais de 0.5 Gols' THEN v_total_goals > 0
        WHEN v_prediction.market_name = 'Mais de 1.5 Gols' THEN v_total_goals > 1
        WHEN v_prediction.market_name = 'Mais de 2.5 Gols' THEN v_total_goals > 2
        WHEN v_prediction.market_name = 'Mais de 3.5 Gols' THEN v_total_goals > 3
        WHEN v_prediction.market_name = 'Menos de 2.5 Gols' THEN v_total_goals < 3
        WHEN v_prediction.market_name = 'Menos de 3.5 Gols' THEN v_total_goals < 4
        WHEN v_prediction.market_name = 'Ambas Marcam - Sim' THEN NEW.home_score > 0 AND NEW.away_score > 0
        WHEN v_prediction.market_name = 'Ambas Marcam - Não' THEN NEW.home_score = 0 OR NEW.away_score = 0
        WHEN v_prediction.market_name = '1X (Casa ou Empate)' THEN NEW.home_score >= NEW.away_score
        WHEN v_prediction.market_name = 'X2 (Empate ou Fora)' THEN NEW.away_score >= NEW.home_score
        WHEN v_prediction.market_name = '12 (Casa ou Fora)' THEN NEW.home_score != NEW.away_score
        ELSE NULL
      END;
      
      IF v_actual_result IS NOT NULL THEN
        INSERT INTO prediction_results (
          prediction_id, match_id, market_name, predicted_probability,
          actual_result, was_accurate, brier_score
        ) VALUES (
          v_prediction.id, NEW.id, v_prediction.market_name, v_prediction.probability,
          v_actual_result, (v_prediction.probability >= 0.5) = v_actual_result,
          POWER(v_prediction.probability - CASE WHEN v_actual_result THEN 1 ELSE 0 END, 2)
        )
        ON CONFLICT (prediction_id) DO UPDATE SET
          actual_result = EXCLUDED.actual_result,
          was_accurate = EXCLUDED.was_accurate,
          brier_score = EXCLUDED.brier_score,
          calculated_at = now();
      END IF;
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger
DROP TRIGGER IF EXISTS trigger_auto_validate_match ON matches;
CREATE TRIGGER trigger_auto_validate_match
  AFTER UPDATE ON matches
  FOR EACH ROW
  EXECUTE FUNCTION auto_validate_finished_match();