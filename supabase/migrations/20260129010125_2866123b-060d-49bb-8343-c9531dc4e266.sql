-- Drop and recreate the trigger function with comprehensive market support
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
  v_total_corners INTEGER;
  v_total_cards INTEGER;
  v_was_accurate BOOLEAN;
  v_prob NUMERIC;
  v_market_lower TEXT;
BEGIN
  -- Só executar quando status muda para finalizado
  IF NEW.status IN ('FT', 'AET', 'PEN', 'finished') 
     AND (OLD.status IS NULL OR OLD.status NOT IN ('FT', 'AET', 'PEN', 'finished')) THEN
    
    v_total_goals := COALESCE(NEW.home_score, 0) + COALESCE(NEW.away_score, 0);
    v_total_corners := COALESCE(NEW.corners_home, 0) + COALESCE(NEW.corners_away, 0);
    v_total_cards := COALESCE(NEW.yellow_cards_home, 0) + COALESCE(NEW.yellow_cards_away, 0) + 
                     COALESCE(NEW.red_cards_home, 0) + COALESCE(NEW.red_cards_away, 0);
    
    FOR v_prediction IN 
      SELECT * FROM predictions WHERE match_id = NEW.id
    LOOP
      v_market_lower := LOWER(v_prediction.market_name);
      
      -- Determinar resultado real baseado no mercado
      v_actual_result := CASE
        -- Resultado final
        WHEN v_market_lower LIKE '%vitória casa%' OR v_market_lower LIKE '%casa vence%' THEN 
          NEW.home_score > NEW.away_score
        WHEN v_market_lower LIKE '%vitória fora%' OR v_market_lower LIKE '%fora vence%' THEN 
          NEW.away_score > NEW.home_score
        WHEN v_market_lower LIKE '%empate%' THEN 
          NEW.home_score = NEW.away_score
          
        -- Gols - Mais de
        WHEN v_market_lower LIKE '%mais de 0.5%' OR v_market_lower LIKE '%mais de 0,5%' THEN v_total_goals > 0
        WHEN v_market_lower LIKE '%mais de 1.5%' OR v_market_lower LIKE '%mais de 1,5%' THEN v_total_goals > 1
        WHEN v_market_lower LIKE '%mais de 2.5%' OR v_market_lower LIKE '%mais de 2,5%' THEN v_total_goals > 2
        WHEN v_market_lower LIKE '%mais de 3.5%' OR v_market_lower LIKE '%mais de 3,5%' THEN v_total_goals > 3
        WHEN v_market_lower LIKE '%mais de 4.5%' OR v_market_lower LIKE '%mais de 4,5%' THEN v_total_goals > 4
        
        -- Gols - Menos de
        WHEN v_market_lower LIKE '%menos de 1.5%' OR v_market_lower LIKE '%menos de 1,5%' THEN v_total_goals < 2
        WHEN v_market_lower LIKE '%menos de 2.5%' OR v_market_lower LIKE '%menos de 2,5%' THEN v_total_goals < 3
        WHEN v_market_lower LIKE '%menos de 3.5%' OR v_market_lower LIKE '%menos de 3,5%' THEN v_total_goals < 4
        WHEN v_market_lower LIKE '%menos de 4.5%' OR v_market_lower LIKE '%menos de 4,5%' THEN v_total_goals < 5
        
        -- BTTS (Ambas Marcam)
        WHEN v_market_lower LIKE '%ambas marcam%sim%' OR v_market_lower LIKE '%btts%sim%' THEN 
          NEW.home_score > 0 AND NEW.away_score > 0
        WHEN v_market_lower LIKE '%ambas marcam%não%' OR v_market_lower LIKE '%btts%não%' THEN 
          NEW.home_score = 0 OR NEW.away_score = 0
          
        -- Dupla Chance
        WHEN v_market_lower LIKE '%1x%' OR v_market_lower LIKE '%casa ou empate%' THEN 
          NEW.home_score >= NEW.away_score
        WHEN v_market_lower LIKE '%x2%' OR v_market_lower LIKE '%empate ou fora%' THEN 
          NEW.away_score >= NEW.home_score
        WHEN v_market_lower LIKE '%12%' OR v_market_lower LIKE '%casa ou fora%' THEN 
          NEW.home_score != NEW.away_score
          
        -- Escanteios (só se tiver dados)
        WHEN (v_market_lower LIKE '%escanteio%' OR LOWER(v_prediction.market_type) = 'corners') 
             AND NEW.corners_home IS NOT NULL AND NEW.corners_away IS NOT NULL THEN
          CASE
            WHEN v_market_lower LIKE '%mais de 7.5%' OR v_market_lower LIKE '%mais de 7,5%' THEN v_total_corners > 7
            WHEN v_market_lower LIKE '%mais de 8.5%' OR v_market_lower LIKE '%mais de 8,5%' THEN v_total_corners > 8
            WHEN v_market_lower LIKE '%mais de 9.5%' OR v_market_lower LIKE '%mais de 9,5%' THEN v_total_corners > 9
            WHEN v_market_lower LIKE '%mais de 10.5%' OR v_market_lower LIKE '%mais de 10,5%' THEN v_total_corners > 10
            WHEN v_market_lower LIKE '%mais de 11.5%' OR v_market_lower LIKE '%mais de 11,5%' THEN v_total_corners > 11
            WHEN v_market_lower LIKE '%menos de 9.5%' OR v_market_lower LIKE '%menos de 9,5%' THEN v_total_corners < 10
            WHEN v_market_lower LIKE '%menos de 10.5%' OR v_market_lower LIKE '%menos de 10,5%' THEN v_total_corners < 11
            ELSE NULL
          END
          
        -- Cartões (só se tiver dados)
        WHEN (v_market_lower LIKE '%cartõ%' OR v_market_lower LIKE '%cartao%' OR LOWER(v_prediction.market_type) = 'cards')
             AND NEW.yellow_cards_home IS NOT NULL AND NEW.yellow_cards_away IS NOT NULL THEN
          CASE
            WHEN v_market_lower LIKE '%mais de 2.5%' OR v_market_lower LIKE '%mais de 2,5%' THEN v_total_cards > 2
            WHEN v_market_lower LIKE '%mais de 3.5%' OR v_market_lower LIKE '%mais de 3,5%' THEN v_total_cards > 3
            WHEN v_market_lower LIKE '%mais de 4.5%' OR v_market_lower LIKE '%mais de 4,5%' THEN v_total_cards > 4
            WHEN v_market_lower LIKE '%mais de 5.5%' OR v_market_lower LIKE '%mais de 5,5%' THEN v_total_cards > 5
            WHEN v_market_lower LIKE '%menos de 4.5%' OR v_market_lower LIKE '%menos de 4,5%' THEN v_total_cards < 5
            WHEN v_market_lower LIKE '%menos de 5.5%' OR v_market_lower LIKE '%menos de 5,5%' THEN v_total_cards < 6
            ELSE NULL
          END
          
        -- Placar exato
        WHEN LOWER(v_prediction.market_type) = 'correct_score' THEN
          v_prediction.market_name ~ (NEW.home_score::TEXT || '[-x]' || NEW.away_score::TEXT)
          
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
DROP TRIGGER IF EXISTS auto_validate_finished_match ON matches;
CREATE TRIGGER auto_validate_finished_match
  AFTER UPDATE ON matches
  FOR EACH ROW
  EXECUTE FUNCTION auto_validate_finished_match();