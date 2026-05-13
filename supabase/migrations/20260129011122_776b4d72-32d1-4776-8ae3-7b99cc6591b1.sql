-- Atualizar função de consolidação para cobrir mais mercados
CREATE OR REPLACE FUNCTION consolidate_pending_validations()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  processed_count INTEGER := 0;
  pred RECORD;
  total_goals INTEGER;
  total_corners INTEGER;
  total_cards INTEGER;
  actual_result BOOLEAN;
  was_accurate BOOLEAN;
  brier_score NUMERIC;
  normalized_prob NUMERIC;
  lower_market_name TEXT;
  lower_market_type TEXT;
BEGIN
  FOR pred IN 
    SELECT 
      p.id as prediction_id,
      p.market_type,
      p.market_name,
      p.probability,
      m.id as match_id,
      m.home_score,
      m.away_score,
      m.corners_home,
      m.corners_away,
      m.yellow_cards_home,
      m.yellow_cards_away,
      m.red_cards_home,
      m.red_cards_away
    FROM predictions p
    JOIN matches m ON p.match_id = m.id
    WHERE m.status IN ('FT', 'AET', 'PEN', 'finished')
    AND m.home_score IS NOT NULL
    AND m.away_score IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM prediction_results pr WHERE pr.prediction_id = p.id
    )
    LIMIT 2000
  LOOP
    actual_result := NULL;
    total_goals := pred.home_score + pred.away_score;
    total_corners := COALESCE(pred.corners_home, 0) + COALESCE(pred.corners_away, 0);
    total_cards := COALESCE(pred.yellow_cards_home, 0) + COALESCE(pred.yellow_cards_away, 0) + 
                   COALESCE(pred.red_cards_home, 0) + COALESCE(pred.red_cards_away, 0);
    
    lower_market_name := LOWER(pred.market_name);
    lower_market_type := LOWER(pred.market_type);
    
    -- GOLS (Over/Under)
    IF lower_market_type LIKE '%gol%' OR lower_market_name LIKE '%gol%' THEN
      IF lower_market_name LIKE '%0.5%' OR lower_market_name LIKE '%0,5%' THEN
        IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
          actual_result := total_goals > 0;
        ELSIF lower_market_name LIKE '%menos%' OR lower_market_name LIKE '%under%' THEN
          actual_result := total_goals < 1;
        END IF;
      ELSIF lower_market_name LIKE '%1.5%' OR lower_market_name LIKE '%1,5%' THEN
        IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
          actual_result := total_goals > 1;
        ELSE
          actual_result := total_goals < 2;
        END IF;
      ELSIF lower_market_name LIKE '%2.5%' OR lower_market_name LIKE '%2,5%' THEN
        IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
          actual_result := total_goals > 2;
        ELSE
          actual_result := total_goals < 3;
        END IF;
      ELSIF lower_market_name LIKE '%3.5%' OR lower_market_name LIKE '%3,5%' THEN
        IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
          actual_result := total_goals > 3;
        ELSE
          actual_result := total_goals < 4;
        END IF;
      ELSIF lower_market_name LIKE '%4.5%' OR lower_market_name LIKE '%4,5%' THEN
        IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
          actual_result := total_goals > 4;
        ELSE
          actual_result := total_goals < 5;
        END IF;
      END IF;
    
    -- ESCANTEIOS (Corners)
    ELSIF lower_market_type LIKE '%corner%' OR lower_market_type LIKE '%escant%' 
          OR lower_market_name LIKE '%escant%' OR lower_market_name LIKE '%corner%' THEN
      IF pred.corners_home IS NOT NULL AND pred.corners_away IS NOT NULL THEN
        IF lower_market_name LIKE '%7.5%' OR lower_market_name LIKE '%7,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_corners > 7;
          ELSE
            actual_result := total_corners < 8;
          END IF;
        ELSIF lower_market_name LIKE '%8.5%' OR lower_market_name LIKE '%8,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_corners > 8;
          ELSE
            actual_result := total_corners < 9;
          END IF;
        ELSIF lower_market_name LIKE '%9.5%' OR lower_market_name LIKE '%9,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_corners > 9;
          ELSE
            actual_result := total_corners < 10;
          END IF;
        ELSIF lower_market_name LIKE '%10.5%' OR lower_market_name LIKE '%10,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_corners > 10;
          ELSE
            actual_result := total_corners < 11;
          END IF;
        ELSIF lower_market_name LIKE '%11.5%' OR lower_market_name LIKE '%11,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_corners > 11;
          ELSE
            actual_result := total_corners < 12;
          END IF;
        END IF;
      END IF;
    
    -- CARTÕES (Cards)
    ELSIF lower_market_type LIKE '%card%' OR lower_market_type LIKE '%cart%' 
          OR lower_market_name LIKE '%cart%' THEN
      IF pred.yellow_cards_home IS NOT NULL THEN
        IF lower_market_name LIKE '%2.5%' OR lower_market_name LIKE '%2,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_cards > 2;
          ELSE
            actual_result := total_cards < 3;
          END IF;
        ELSIF lower_market_name LIKE '%3.5%' OR lower_market_name LIKE '%3,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_cards > 3;
          ELSE
            actual_result := total_cards < 4;
          END IF;
        ELSIF lower_market_name LIKE '%4.5%' OR lower_market_name LIKE '%4,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_cards > 4;
          ELSE
            actual_result := total_cards < 5;
          END IF;
        ELSIF lower_market_name LIKE '%5.5%' OR lower_market_name LIKE '%5,5%' THEN
          IF lower_market_name LIKE '%mais%' OR lower_market_name LIKE '%over%' THEN
            actual_result := total_cards > 5;
          ELSE
            actual_result := total_cards < 6;
          END IF;
        END IF;
      END IF;
    
    -- AMBAS MARCAM (BTTS)
    ELSIF lower_market_type LIKE '%btts%' OR lower_market_type LIKE '%ambas%' 
          OR lower_market_name LIKE '%ambas%' THEN
      IF lower_market_name LIKE '%sim%' OR lower_market_name LIKE '%yes%' 
         OR (NOT lower_market_name LIKE '%não%' AND NOT lower_market_name LIKE '%no %') THEN
        actual_result := pred.home_score > 0 AND pred.away_score > 0;
      ELSE
        actual_result := pred.home_score = 0 OR pred.away_score = 0;
      END IF;
    
    -- RESULTADO FINAL
    ELSIF lower_market_type LIKE '%result%' OR lower_market_type LIKE '%1x2%' THEN
      IF lower_market_name LIKE '%casa%' OR lower_market_name LIKE '%home%' OR lower_market_name LIKE '%1%' THEN
        actual_result := pred.home_score > pred.away_score;
      ELSIF lower_market_name LIKE '%fora%' OR lower_market_name LIKE '%away%' OR lower_market_name LIKE '%2%' THEN
        actual_result := pred.away_score > pred.home_score;
      ELSIF lower_market_name LIKE '%empate%' OR lower_market_name LIKE '%draw%' OR lower_market_name LIKE '%x%' THEN
        actual_result := pred.home_score = pred.away_score;
      END IF;
    
    -- DUPLA CHANCE
    ELSIF lower_market_type LIKE '%double%' OR lower_market_type LIKE '%dupla%' THEN
      IF lower_market_name LIKE '%1x%' THEN
        actual_result := pred.home_score >= pred.away_score;
      ELSIF lower_market_name LIKE '%x2%' THEN
        actual_result := pred.away_score >= pred.home_score;
      ELSIF lower_market_name LIKE '%12%' THEN
        actual_result := pred.home_score != pred.away_score;
      END IF;
    END IF;
    
    -- Se conseguiu determinar o resultado
    IF actual_result IS NOT NULL THEN
      normalized_prob := CASE WHEN pred.probability > 1 THEN pred.probability / 100.0 ELSE pred.probability END;
      was_accurate := CASE WHEN normalized_prob >= 0.5 THEN actual_result ELSE NOT actual_result END;
      brier_score := POWER(normalized_prob - CASE WHEN actual_result THEN 1 ELSE 0 END, 2);
      
      INSERT INTO prediction_results (
        prediction_id, match_id, market_name, predicted_probability, 
        actual_result, was_accurate, brier_score
      )
      VALUES (
        pred.prediction_id, pred.match_id, pred.market_name, normalized_prob,
        actual_result, was_accurate, brier_score
      )
      ON CONFLICT (prediction_id) DO NOTHING;
      
      processed_count := processed_count + 1;
    END IF;
  END LOOP;
  
  RETURN processed_count;
END;
$$;