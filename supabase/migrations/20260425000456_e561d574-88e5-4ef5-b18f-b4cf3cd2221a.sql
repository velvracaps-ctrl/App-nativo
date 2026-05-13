
-- 1. LIMPEZA: remover prediction_results de mercados de escanteios/cartões que foram validados
--    sem ter stats reais (corners_home + corners_away = 0 indica ausência de dados)
DELETE FROM public.prediction_results pr
USING public.matches m
WHERE pr.match_id = m.id
  AND (
    (LOWER(pr.market_name) LIKE '%escanteio%' OR LOWER(pr.market_name) LIKE '%corner%')
    AND COALESCE(m.corners_home, 0) = 0 
    AND COALESCE(m.corners_away, 0) = 0
  );

DELETE FROM public.prediction_results pr
USING public.matches m
WHERE pr.match_id = m.id
  AND (
    LOWER(pr.market_name) LIKE '%cart%' OR LOWER(pr.market_name) LIKE '%card%'
  )
  AND COALESCE(m.yellow_cards_home, 0) = 0 
  AND COALESCE(m.yellow_cards_away, 0) = 0
  AND COALESCE(m.red_cards_home, 0) = 0
  AND COALESCE(m.red_cards_away, 0) = 0;

-- 2. CORRIGIR TRIGGER: não validar mercados que dependem de stats ausentes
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
  v_has_corner_stats BOOLEAN;
  v_has_card_stats BOOLEAN;
BEGIN
  IF NEW.status IN ('FT', 'AET', 'PEN', 'finished') 
     AND (OLD.status IS NULL OR OLD.status NOT IN ('FT', 'AET', 'PEN', 'finished')) THEN
    
    v_total_goals := COALESCE(NEW.home_score, 0) + COALESCE(NEW.away_score, 0);
    v_total_corners := COALESCE(NEW.corners_home, 0) + COALESCE(NEW.corners_away, 0);
    v_total_cards := COALESCE(NEW.yellow_cards_home, 0) + COALESCE(NEW.yellow_cards_away, 0) + 
                     COALESCE(NEW.red_cards_home, 0) + COALESCE(NEW.red_cards_away, 0);
    
    v_has_corner_stats := (NEW.corners_home IS NOT NULL AND NEW.corners_away IS NOT NULL 
                           AND (NEW.corners_home > 0 OR NEW.corners_away > 0));
    v_has_card_stats := (v_total_cards > 0);
    
    FOR v_prediction IN 
      SELECT * FROM predictions WHERE match_id = NEW.id
    LOOP
      v_market_lower := LOWER(v_prediction.market_name);
      v_actual_result := NULL;
      
      -- ESCANTEIOS: só validar se tiver stats reais
      IF (v_market_lower LIKE '%escanteio%' OR v_market_lower LIKE '%corner%' 
          OR LOWER(v_prediction.market_type) IN ('corners','escanteios')) THEN
        
        IF v_has_corner_stats THEN
          v_actual_result := CASE
            WHEN v_market_lower LIKE '%7.5%' OR v_market_lower LIKE '%7,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_corners > 7 ELSE v_total_corners < 8 END
            WHEN v_market_lower LIKE '%8.5%' OR v_market_lower LIKE '%8,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_corners > 8 ELSE v_total_corners < 9 END
            WHEN v_market_lower LIKE '%9.5%' OR v_market_lower LIKE '%9,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_corners > 9 ELSE v_total_corners < 10 END
            WHEN v_market_lower LIKE '%10.5%' OR v_market_lower LIKE '%10,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_corners > 10 ELSE v_total_corners < 11 END
            WHEN v_market_lower LIKE '%11.5%' OR v_market_lower LIKE '%11,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_corners > 11 ELSE v_total_corners < 12 END
            ELSE NULL
          END;
        END IF;
      
      -- CARTÕES: só validar se tiver stats reais
      ELSIF (v_market_lower LIKE '%cart%' OR v_market_lower LIKE '%card%' 
             OR LOWER(v_prediction.market_type) IN ('cards','cartoes')) THEN
        
        IF v_has_card_stats THEN
          v_actual_result := CASE
            WHEN v_market_lower LIKE '%2.5%' OR v_market_lower LIKE '%2,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_cards > 2 ELSE v_total_cards < 3 END
            WHEN v_market_lower LIKE '%3.5%' OR v_market_lower LIKE '%3,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_cards > 3 ELSE v_total_cards < 4 END
            WHEN v_market_lower LIKE '%4.5%' OR v_market_lower LIKE '%4,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_cards > 4 ELSE v_total_cards < 5 END
            WHEN v_market_lower LIKE '%5.5%' OR v_market_lower LIKE '%5,5%' THEN 
              CASE WHEN v_market_lower LIKE '%mais%' OR v_market_lower LIKE '%over%' THEN v_total_cards > 5 ELSE v_total_cards < 6 END
            ELSE NULL
          END;
        END IF;
      
      -- GOLS - Mais de
      ELSIF v_market_lower LIKE '%mais de 0.5%' OR v_market_lower LIKE '%mais de 0,5%' OR v_market_lower LIKE '%over 0.5%' THEN v_actual_result := v_total_goals > 0;
      ELSIF v_market_lower LIKE '%mais de 1.5%' OR v_market_lower LIKE '%mais de 1,5%' OR v_market_lower LIKE '%over 1.5%' THEN v_actual_result := v_total_goals > 1;
      ELSIF v_market_lower LIKE '%mais de 2.5%' OR v_market_lower LIKE '%mais de 2,5%' OR v_market_lower LIKE '%over 2.5%' THEN v_actual_result := v_total_goals > 2;
      ELSIF v_market_lower LIKE '%mais de 3.5%' OR v_market_lower LIKE '%mais de 3,5%' OR v_market_lower LIKE '%over 3.5%' THEN v_actual_result := v_total_goals > 3;
      ELSIF v_market_lower LIKE '%mais de 4.5%' OR v_market_lower LIKE '%mais de 4,5%' OR v_market_lower LIKE '%over 4.5%' THEN v_actual_result := v_total_goals > 4;
      
      -- GOLS - Menos de
      ELSIF v_market_lower LIKE '%menos de 1.5%' OR v_market_lower LIKE '%menos de 1,5%' OR v_market_lower LIKE '%under 1.5%' THEN v_actual_result := v_total_goals < 2;
      ELSIF v_market_lower LIKE '%menos de 2.5%' OR v_market_lower LIKE '%menos de 2,5%' OR v_market_lower LIKE '%under 2.5%' THEN v_actual_result := v_total_goals < 3;
      ELSIF v_market_lower LIKE '%menos de 3.5%' OR v_market_lower LIKE '%menos de 3,5%' OR v_market_lower LIKE '%under 3.5%' THEN v_actual_result := v_total_goals < 4;
      ELSIF v_market_lower LIKE '%menos de 4.5%' OR v_market_lower LIKE '%menos de 4,5%' OR v_market_lower LIKE '%under 4.5%' THEN v_actual_result := v_total_goals < 5;
      
      -- Resultado final
      ELSIF v_market_lower LIKE '%vitória casa%' OR v_market_lower LIKE '%casa vence%' OR v_market_lower LIKE '%home win%' THEN v_actual_result := NEW.home_score > NEW.away_score;
      ELSIF v_market_lower LIKE '%vitória fora%' OR v_market_lower LIKE '%fora vence%' OR v_market_lower LIKE '%away win%' THEN v_actual_result := NEW.away_score > NEW.home_score;
      ELSIF v_market_lower LIKE '%empate%' OR v_market_lower = 'draw' THEN v_actual_result := NEW.home_score = NEW.away_score;
      
      -- BTTS
      ELSIF v_market_lower LIKE '%ambas marcam%sim%' OR v_market_lower LIKE '%btts%sim%' OR v_market_lower LIKE '%ambas marcam - sim%' THEN v_actual_result := NEW.home_score > 0 AND NEW.away_score > 0;
      ELSIF v_market_lower LIKE '%ambas marcam%não%' OR v_market_lower LIKE '%btts%não%' OR v_market_lower LIKE '%ambas marcam - não%' THEN v_actual_result := NEW.home_score = 0 OR NEW.away_score = 0;
      
      -- Dupla Chance
      ELSIF v_market_lower LIKE '%1x%' OR v_market_lower LIKE '%casa ou empate%' THEN v_actual_result := NEW.home_score >= NEW.away_score;
      ELSIF v_market_lower LIKE '%x2%' OR v_market_lower LIKE '%empate ou fora%' THEN v_actual_result := NEW.away_score >= NEW.home_score;
      ELSIF v_market_lower LIKE '%12 (%' OR v_market_lower LIKE '%casa ou fora%' THEN v_actual_result := NEW.home_score != NEW.away_score;
      END IF;
      
      IF v_actual_result IS NOT NULL THEN
        v_prob := CASE WHEN v_prediction.probability > 1 THEN v_prediction.probability / 100 ELSE v_prediction.probability END;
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

-- 3. FUNÇÃO PARA RECALCULAR MÉTRICAS GLOBAIS após limpeza
CREATE OR REPLACE FUNCTION public.recalculate_accuracy_metrics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_total INT;
  v_correct INT;
  v_accuracy NUMERIC;
  v_brier NUMERIC;
BEGIN
  SELECT 
    COUNT(*),
    SUM(CASE WHEN was_accurate THEN 1 ELSE 0 END),
    AVG(CASE WHEN was_accurate THEN 100.0 ELSE 0 END),
    AVG(brier_score)
  INTO v_total, v_correct, v_accuracy, v_brier
  FROM prediction_results;

  -- Limpar métricas antigas
  DELETE FROM accuracy_metrics WHERE metric_type IN ('global','market','confidence');

  -- Métrica global
  INSERT INTO accuracy_metrics (metric_type, metric_key, total_predictions, correct_predictions, accuracy_rate, avg_brier_score, last_calculated_at)
  VALUES ('global', 'all', v_total, v_correct, COALESCE(v_accuracy, 0), COALESCE(v_brier, 0), now());

  -- Por mercado
  INSERT INTO accuracy_metrics (metric_type, metric_key, total_predictions, correct_predictions, accuracy_rate, avg_brier_score, last_calculated_at)
  SELECT 
    'market',
    market_name,
    COUNT(*),
    SUM(CASE WHEN was_accurate THEN 1 ELSE 0 END),
    AVG(CASE WHEN was_accurate THEN 100.0 ELSE 0 END),
    AVG(brier_score),
    now()
  FROM prediction_results
  GROUP BY market_name
  HAVING COUNT(*) >= 10;

  -- Por confiança
  INSERT INTO accuracy_metrics (metric_type, metric_key, total_predictions, correct_predictions, accuracy_rate, avg_brier_score, last_calculated_at)
  SELECT 
    'confidence',
    p.confidence_level,
    COUNT(*),
    SUM(CASE WHEN pr.was_accurate THEN 1 ELSE 0 END),
    AVG(CASE WHEN pr.was_accurate THEN 100.0 ELSE 0 END),
    AVG(pr.brier_score),
    now()
  FROM prediction_results pr
  JOIN predictions p ON p.id = pr.prediction_id
  GROUP BY p.confidence_level;

  RETURN jsonb_build_object(
    'success', true,
    'total', v_total,
    'correct', v_correct,
    'accuracy_pct', ROUND(v_accuracy, 2),
    'avg_brier', ROUND(v_brier, 4)
  );
END;
$$;

-- Garantir o trigger
DROP TRIGGER IF EXISTS trg_auto_validate_finished_match ON public.matches;
CREATE TRIGGER trg_auto_validate_finished_match
  AFTER UPDATE ON public.matches
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_validate_finished_match();
