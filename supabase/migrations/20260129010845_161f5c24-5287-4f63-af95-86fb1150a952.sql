-- Função para consolidar todas as predições pendentes de jogos finalizados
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
BEGIN
  -- Processar predições pendentes de jogos finalizados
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
    LIMIT 1000
  LOOP
    actual_result := NULL;
    total_goals := pred.home_score + pred.away_score;
    total_corners := COALESCE(pred.corners_home, 0) + COALESCE(pred.corners_away, 0);
    total_cards := COALESCE(pred.yellow_cards_home, 0) + COALESCE(pred.yellow_cards_away, 0) + 
                   COALESCE(pred.red_cards_home, 0) + COALESCE(pred.red_cards_away, 0);
    
    -- Resultado Final
    IF pred.market_type ILIKE '%result%' OR pred.market_type ILIKE '%resultado%' THEN
      IF pred.market_name ILIKE '%casa%' OR pred.market_name ILIKE '%home%' THEN
        actual_result := pred.home_score > pred.away_score;
      ELSIF pred.market_name ILIKE '%fora%' OR pred.market_name ILIKE '%away%' THEN
        actual_result := pred.away_score > pred.home_score;
      ELSIF pred.market_name ILIKE '%empate%' OR pred.market_name ILIKE '%draw%' THEN
        actual_result := pred.home_score = pred.away_score;
      END IF;
    
    -- Gols Over/Under
    ELSIF pred.market_type ILIKE '%gol%' OR pred.market_type ILIKE '%goal%' THEN
      IF pred.market_name ILIKE '%mais de 0.5%' OR pred.market_name ILIKE '%mais de 0,5%' OR pred.market_name ILIKE '%over 0.5%' THEN
        actual_result := total_goals > 0;
      ELSIF pred.market_name ILIKE '%mais de 1.5%' OR pred.market_name ILIKE '%mais de 1,5%' OR pred.market_name ILIKE '%over 1.5%' THEN
        actual_result := total_goals > 1;
      ELSIF pred.market_name ILIKE '%mais de 2.5%' OR pred.market_name ILIKE '%mais de 2,5%' OR pred.market_name ILIKE '%over 2.5%' THEN
        actual_result := total_goals > 2;
      ELSIF pred.market_name ILIKE '%mais de 3.5%' OR pred.market_name ILIKE '%mais de 3,5%' OR pred.market_name ILIKE '%over 3.5%' THEN
        actual_result := total_goals > 3;
      ELSIF pred.market_name ILIKE '%menos de 1.5%' OR pred.market_name ILIKE '%menos de 1,5%' OR pred.market_name ILIKE '%under 1.5%' THEN
        actual_result := total_goals < 2;
      ELSIF pred.market_name ILIKE '%menos de 2.5%' OR pred.market_name ILIKE '%menos de 2,5%' OR pred.market_name ILIKE '%under 2.5%' THEN
        actual_result := total_goals < 3;
      ELSIF pred.market_name ILIKE '%menos de 3.5%' OR pred.market_name ILIKE '%menos de 3,5%' OR pred.market_name ILIKE '%under 3.5%' THEN
        actual_result := total_goals < 4;
      END IF;
    
    -- BTTS
    ELSIF pred.market_type ILIKE '%btts%' OR pred.market_type ILIKE '%ambas%' OR pred.market_type ILIKE '%marcam%' THEN
      IF pred.market_name ILIKE '%sim%' OR pred.market_name ILIKE '%yes%' THEN
        actual_result := pred.home_score > 0 AND pred.away_score > 0;
      ELSIF pred.market_name ILIKE '%não%' OR pred.market_name ILIKE '%no%' THEN
        actual_result := pred.home_score = 0 OR pred.away_score = 0;
      END IF;
    
    -- Dupla Chance
    ELSIF pred.market_type ILIKE '%double%' OR pred.market_type ILIKE '%dupla%' THEN
      IF pred.market_name ILIKE '%1x%' OR pred.market_name ILIKE '%casa ou empate%' THEN
        actual_result := pred.home_score >= pred.away_score;
      ELSIF pred.market_name ILIKE '%x2%' OR pred.market_name ILIKE '%empate ou fora%' THEN
        actual_result := pred.away_score >= pred.home_score;
      ELSIF pred.market_name ILIKE '%12%' OR pred.market_name ILIKE '%casa ou fora%' THEN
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