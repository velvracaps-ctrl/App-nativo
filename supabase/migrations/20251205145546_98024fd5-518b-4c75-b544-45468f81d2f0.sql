
-- Update trigger to handle 'finished' status as well
CREATE OR REPLACE FUNCTION public.auto_validate_finished_match()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_prediction RECORD;
  v_actual_result BOOLEAN;
  v_total_goals INTEGER;
  v_was_accurate BOOLEAN;
  v_prob NUMERIC;
BEGIN
  -- Só executar quando status muda para finalizado (qualquer variante)
  IF NEW.status IN ('FT', 'AET', 'PEN', 'finished') 
     AND (OLD.status IS NULL OR OLD.status NOT IN ('FT', 'AET', 'PEN', 'finished')) THEN
    
    v_total_goals := COALESCE(NEW.home_score, 0) + COALESCE(NEW.away_score, 0);
    
    FOR v_prediction IN 
      SELECT * FROM predictions WHERE match_id = NEW.id
    LOOP
      -- Determinar resultado real baseado no mercado
      v_actual_result := CASE
        WHEN v_prediction.market_name = 'Vitória Casa' THEN NEW.home_score > NEW.away_score
        WHEN v_prediction.market_name = 'Vitória Fora' THEN NEW.away_score > NEW.home_score
        WHEN v_prediction.market_name = 'Empate' THEN NEW.home_score = NEW.away_score
        WHEN v_prediction.market_name = 'Mais de 0.5 Gols' OR v_prediction.market_name LIKE '%Mais de 0.5%' THEN v_total_goals > 0
        WHEN v_prediction.market_name = 'Mais de 1.5 Gols' OR v_prediction.market_name LIKE '%Mais de 1.5%' THEN v_total_goals > 1
        WHEN v_prediction.market_name = 'Mais de 2.5 Gols' OR v_prediction.market_name LIKE '%Mais de 2.5%' THEN v_total_goals > 2
        WHEN v_prediction.market_name = 'Mais de 3.5 Gols' OR v_prediction.market_name LIKE '%Mais de 3.5%' THEN v_total_goals > 3
        WHEN v_prediction.market_name = 'Menos de 2.5 Gols' OR v_prediction.market_name LIKE '%Menos de 2.5%' THEN v_total_goals < 3
        WHEN v_prediction.market_name = 'Menos de 3.5 Gols' OR v_prediction.market_name LIKE '%Menos de 3.5%' THEN v_total_goals < 4
        WHEN v_prediction.market_name = 'Ambas Marcam - Sim' OR v_prediction.market_name LIKE '%BTTS%Sim%' THEN NEW.home_score > 0 AND NEW.away_score > 0
        WHEN v_prediction.market_name = 'Ambas Marcam - Não' OR v_prediction.market_name LIKE '%BTTS%Não%' THEN NEW.home_score = 0 OR NEW.away_score = 0
        WHEN v_prediction.market_name = '1X (Casa ou Empate)' OR v_prediction.market_name LIKE '%1X%' THEN NEW.home_score >= NEW.away_score
        WHEN v_prediction.market_name = 'X2 (Empate ou Fora)' OR v_prediction.market_name LIKE '%X2%' THEN NEW.away_score >= NEW.home_score
        WHEN v_prediction.market_name = '12 (Casa ou Fora)' OR v_prediction.market_name LIKE '%12%' THEN NEW.home_score != NEW.away_score
        ELSE NULL
      END;
      
      IF v_actual_result IS NOT NULL THEN
        -- Normalizar probabilidade (0-1)
        v_prob := CASE WHEN v_prediction.probability > 1 THEN v_prediction.probability / 100 ELSE v_prediction.probability END;
        
        -- Calcular se acertou: prob >= 0.5 significa que predisse que aconteceria
        v_was_accurate := (v_prob >= 0.5) = v_actual_result;
        
        INSERT INTO prediction_results (
          prediction_id, match_id, market_name, predicted_probability,
          actual_result, was_accurate, brier_score
        ) VALUES (
          v_prediction.id, NEW.id, v_prediction.market_name, v_prob,
          v_actual_result, v_was_accurate,
          POWER(v_prob - CASE WHEN v_actual_result THEN 1 ELSE 0 END, 2)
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
$function$;

-- Ensure trigger exists
DROP TRIGGER IF EXISTS auto_validate_finished_match_trigger ON matches;
CREATE TRIGGER auto_validate_finished_match_trigger
  AFTER UPDATE ON matches
  FOR EACH ROW
  EXECUTE FUNCTION auto_validate_finished_match();
