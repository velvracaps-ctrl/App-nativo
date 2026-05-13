
-- ============================================================
-- ETAPA 1: SCHEMA — Sistema de Inteligência Profissional v2.0
-- ============================================================

-- 1. Adicionar novas colunas
ALTER TABLE public.predictions
  ADD COLUMN IF NOT EXISTS performance_score numeric,
  ADD COLUMN IF NOT EXISTS category text DEFAULT 'exploratory',
  ADD COLUMN IF NOT EXISTS is_filtered_out boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS consensus_score numeric,
  ADD COLUMN IF NOT EXISTS probability_stability numeric;

-- 2. Constraint de categoria
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'predictions_category_check'
  ) THEN
    ALTER TABLE public.predictions
      ADD CONSTRAINT predictions_category_check
      CHECK (category IN ('exploratory','recommended','premium','elite_value'));
  END IF;
END $$;

-- 3. Índices
CREATE INDEX IF NOT EXISTS idx_predictions_category_created
  ON public.predictions (category, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_predictions_performance_premium
  ON public.predictions (performance_score DESC)
  WHERE category IN ('premium','elite_value');

CREATE INDEX IF NOT EXISTS idx_predictions_filtered
  ON public.predictions (is_filtered_out, category)
  WHERE is_filtered_out = false;

-- ============================================================
-- 4. Função de classificação (calcula QS, perf_score e category)
-- ============================================================
CREATE OR REPLACE FUNCTION public.classify_prediction_values(
  p_expected_value numeric,
  p_quality_score numeric,
  p_confidence_level text,
  p_risk_level text,
  p_consensus_score numeric,
  p_probability_stability numeric,
  p_odds numeric
)
RETURNS TABLE (
  out_quality_score numeric,
  out_performance_score numeric,
  out_category text
)
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v_risk_score int;
  v_conf_num   numeric;
  v_risk_inv   numeric;
  v_ev_norm    numeric;
  v_consensus  numeric;
  v_stability  numeric;
  v_qs         numeric;
  v_ev         numeric;
  v_perf_raw   numeric;
  v_perf       numeric;
  v_cat        text;
  v_conf_lower text;
  v_risk_lower text;
BEGIN
  v_conf_lower := LOWER(COALESCE(p_confidence_level, 'média'));
  v_risk_lower := LOWER(COALESCE(p_risk_level, 'médio'));

  -- Mapas
  v_risk_score := CASE v_risk_lower
    WHEN 'baixo' THEN 1
    WHEN 'low'   THEN 1
    WHEN 'alto'  THEN 3
    WHEN 'high'  THEN 3
    ELSE 2
  END;

  v_conf_num := CASE v_conf_lower
    WHEN 'alta'   THEN 1.0
    WHEN 'high'   THEN 1.0
    WHEN 'baixa'  THEN 0.3
    WHEN 'low'    THEN 0.3
    ELSE 0.6
  END;

  v_risk_inv := CASE v_risk_score WHEN 1 THEN 1.0 WHEN 2 THEN 0.5 ELSE 0.0 END;

  -- EV: se nulo, estimar via odds (implied prob ~ 1/odds → assume EV neutro 0)
  v_ev := COALESCE(p_expected_value, 0);

  -- Normalizar EV no intervalo [-0.10, 0.20] → [0, 1]
  v_ev_norm := GREATEST(0, LEAST(1, (v_ev + 0.10) / 0.30));

  v_consensus := COALESCE(p_consensus_score, 0.5);
  v_stability := COALESCE(p_probability_stability, 0.5);

  -- Quality score (recalculado se nulo)
  IF p_quality_score IS NULL THEN
    v_qs := (35 * v_ev_norm)
          + (25 * v_conf_num)
          + (20 * v_risk_inv)
          + (10 * v_consensus)
          + (10 * v_stability);
  ELSE
    v_qs := p_quality_score;
  END IF;
  v_qs := GREATEST(0, LEAST(100, v_qs));

  -- Performance score: EV*50 + QS*0.3 - risk*0.2 (raw range ~-5..40)
  v_perf_raw := (v_ev * 50) + (v_qs * 0.3) - (v_risk_score * 0.2);
  -- Normalizar para 0-100 (mapeia -5..40 → 0..100)
  v_perf := ((v_perf_raw + 5) / 45.0) * 100.0;
  v_perf := GREATEST(0, LEAST(100, v_perf));

  -- Categoria (ordem importa: elite_value primeiro)
  IF v_ev > 0.10 AND v_qs >= 80 AND v_risk_score <= 2 AND v_perf >= 75 THEN
    v_cat := 'elite_value';
  ELSIF v_qs >= 80 AND v_ev > 0.08 AND v_conf_num >= 1.0 AND v_risk_score <= 2 THEN
    v_cat := 'premium';
  ELSIF v_qs >= 70 AND v_ev > 0 AND v_conf_num >= 0.6 AND v_risk_score <= 2 THEN
    v_cat := 'recommended';
  ELSE
    v_cat := 'exploratory';
  END IF;

  RETURN QUERY SELECT v_qs, v_perf, v_cat;
END;
$$;

-- ============================================================
-- 5. Trigger BEFORE INSERT/UPDATE
-- ============================================================
CREATE OR REPLACE FUNCTION public.tg_classify_prediction()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result RECORD;
BEGIN
  SELECT * INTO v_result
  FROM public.classify_prediction_values(
    NEW.expected_value,
    NEW.quality_score,
    NEW.confidence_level,
    NEW.risk_level,
    NEW.consensus_score,
    NEW.probability_stability,
    NEW.odds
  );

  NEW.quality_score := v_result.out_quality_score;
  NEW.performance_score := v_result.out_performance_score;
  NEW.category := v_result.out_category;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_predictions_classify ON public.predictions;
CREATE TRIGGER trg_predictions_classify
  BEFORE INSERT OR UPDATE OF expected_value, quality_score, confidence_level,
                              risk_level, consensus_score, probability_stability, odds
  ON public.predictions
  FOR EACH ROW
  EXECUTE FUNCTION public.tg_classify_prediction();

-- ============================================================
-- 6. Função de backfill em lotes
-- ============================================================
CREATE OR REPLACE FUNCTION public.backfill_legacy_predictions(p_batch_size int DEFAULT 5000)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_processed int := 0;
  v_implied numeric;
  v_ev numeric;
  v_risk text;
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT id, probability, odds, expected_value, risk_level, confidence_level
    FROM public.predictions
    WHERE category = 'exploratory'
      AND quality_score IS NULL
    LIMIT p_batch_size
  LOOP
    -- Estimar EV se nulo
    IF rec.expected_value IS NULL AND rec.odds IS NOT NULL AND rec.odds > 0 THEN
      v_implied := 1.0 / rec.odds;
      v_ev := COALESCE(rec.probability, 0) - v_implied;
    ELSE
      v_ev := rec.expected_value;
    END IF;

    -- Estimar risco se nulo
    IF rec.risk_level IS NULL THEN
      IF rec.odds IS NULL THEN
        v_risk := 'médio';
      ELSIF rec.odds BETWEEN 1.40 AND 1.80 AND COALESCE(rec.probability, 0) > 0.6 THEN
        v_risk := 'baixo';
      ELSIF rec.odds > 3.5 THEN
        v_risk := 'alto';
      ELSE
        v_risk := 'médio';
      END IF;
    ELSE
      v_risk := rec.risk_level;
    END IF;

    -- Update aciona o trigger que recalcula tudo
    UPDATE public.predictions
    SET expected_value = v_ev,
        risk_level = v_risk,
        confidence_level = COALESCE(confidence_level, 'Média')
    WHERE id = rec.id;

    v_processed := v_processed + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'processed', v_processed,
    'remaining', (SELECT COUNT(*) FROM public.predictions WHERE category = 'exploratory' AND quality_score IS NULL)
  );
END;
$$;

-- ============================================================
-- 7. Função de métricas avançadas (substitui a antiga)
-- ============================================================
CREATE OR REPLACE FUNCTION public.recalculate_advanced_metrics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_acc_total       numeric;
  v_acc_recommended numeric;
  v_acc_premium     numeric;
  v_acc_elite       numeric;
  v_avg_ev          numeric;
  v_conf_avg        numeric;
  v_risk_avg        numeric;
  v_perf_index      numeric;
  v_consistency     numeric;
BEGIN
  -- Acurácia por categoria
  SELECT AVG(CASE WHEN pr.was_accurate THEN 100.0 ELSE 0 END)
    INTO v_acc_total
  FROM prediction_results pr;

  SELECT AVG(CASE WHEN pr.was_accurate THEN 100.0 ELSE 0 END)
    INTO v_acc_recommended
  FROM prediction_results pr
  JOIN predictions p ON p.id = pr.prediction_id
  WHERE p.category IN ('recommended','premium','elite_value')
    AND p.is_filtered_out = false;

  SELECT AVG(CASE WHEN pr.was_accurate THEN 100.0 ELSE 0 END)
    INTO v_acc_premium
  FROM prediction_results pr
  JOIN predictions p ON p.id = pr.prediction_id
  WHERE p.category IN ('premium','elite_value')
    AND p.is_filtered_out = false;

  SELECT AVG(CASE WHEN pr.was_accurate THEN 100.0 ELSE 0 END)
    INTO v_acc_elite
  FROM prediction_results pr
  JOIN predictions p ON p.id = pr.prediction_id
  WHERE p.category = 'elite_value'
    AND p.is_filtered_out = false;

  -- Médias auxiliares (apenas em recomendados+)
  SELECT
    AVG(p.expected_value),
    AVG(CASE LOWER(p.confidence_level)
          WHEN 'alta' THEN 1.0 WHEN 'high' THEN 1.0
          WHEN 'baixa' THEN 0.3 WHEN 'low' THEN 0.3
          ELSE 0.6 END),
    AVG(CASE LOWER(p.risk_level)
          WHEN 'baixo' THEN 1 WHEN 'low' THEN 1
          WHEN 'alto' THEN 3 WHEN 'high' THEN 3
          ELSE 2 END)
  INTO v_avg_ev, v_conf_avg, v_risk_avg
  FROM predictions p
  WHERE p.category IN ('recommended','premium','elite_value')
    AND p.is_filtered_out = false
    AND p.created_at > now() - interval '30 days';

  -- Performance index
  v_perf_index := (COALESCE(v_acc_recommended, 0) * 0.4)
                + (GREATEST(0, LEAST(1, (COALESCE(v_avg_ev, 0) + 0.10) / 0.30)) * 100 * 0.3)
                + (COALESCE(v_conf_avg, 0.5) * 100 * 0.2)
                - (COALESCE(v_risk_avg, 2) / 3.0 * 100 * 0.1);
  v_perf_index := GREATEST(0, LEAST(100, v_perf_index));

  -- Consistência: 1 - desvio-padrão da acurácia diária dos últimos 30d (rolling)
  SELECT 100 - LEAST(100, COALESCE(STDDEV(daily_acc), 0))
    INTO v_consistency
  FROM (
    SELECT DATE(pr.calculated_at) AS d,
           AVG(CASE WHEN pr.was_accurate THEN 100.0 ELSE 0 END) AS daily_acc
    FROM prediction_results pr
    JOIN predictions p ON p.id = pr.prediction_id
    WHERE p.category IN ('recommended','premium','elite_value')
      AND pr.calculated_at > now() - interval '30 days'
    GROUP BY DATE(pr.calculated_at)
  ) t;

  -- Limpar e inserir
  DELETE FROM accuracy_metrics
  WHERE metric_key IN ('accuracy_total','accuracy_recommended','accuracy_premium',
                       'accuracy_elite','performance_index','average_expected_value',
                       'consistency_score');

  INSERT INTO accuracy_metrics (metric_type, metric_key, total_predictions, correct_predictions, accuracy_rate, last_calculated_at)
  VALUES
    ('advanced','accuracy_total',         (SELECT COUNT(*) FROM prediction_results), 0, COALESCE(v_acc_total,0),       now()),
    ('advanced','accuracy_recommended',   0, 0, COALESCE(v_acc_recommended,0), now()),
    ('advanced','accuracy_premium',       0, 0, COALESCE(v_acc_premium,0),     now()),
    ('advanced','accuracy_elite',         0, 0, COALESCE(v_acc_elite,0),       now()),
    ('advanced','performance_index',      0, 0, COALESCE(v_perf_index,0),      now()),
    ('advanced','average_expected_value', 0, 0, COALESCE(v_avg_ev,0)*100,      now()),
    ('advanced','consistency_score',      0, 0, COALESCE(v_consistency,0),     now());

  RETURN jsonb_build_object(
    'success', true,
    'accuracy_total',       ROUND(COALESCE(v_acc_total,0), 2),
    'accuracy_recommended', ROUND(COALESCE(v_acc_recommended,0), 2),
    'accuracy_premium',     ROUND(COALESCE(v_acc_premium,0), 2),
    'accuracy_elite',       ROUND(COALESCE(v_acc_elite,0), 2),
    'performance_index',    ROUND(COALESCE(v_perf_index,0), 2),
    'average_ev',           ROUND(COALESCE(v_avg_ev,0), 4),
    'consistency_score',    ROUND(COALESCE(v_consistency,0), 2)
  );
END;
$$;
