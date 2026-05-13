
CREATE OR REPLACE FUNCTION public.calculate_prediction_roi_clv()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pred RECORD;
  v_stake NUMERIC := 1; -- stake unitário padrão (1u)
  v_odd NUMERIC;
  v_profit NUMERIC := 0;
  v_clv NUMERIC := 0;
  v_result TEXT := 'pending';
BEGIN
  SELECT id, market_odds, odds, probability
  INTO v_pred
  FROM public.predictions
  WHERE id = NEW.prediction_id;

  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  v_odd := COALESCE(v_pred.market_odds, v_pred.odds, 1.90);

  -- ROI baseado em stake unitário
  IF NEW.was_accurate THEN
    v_profit := v_stake * (v_odd - 1);
    v_result := 'win';
  ELSE
    v_profit := -v_stake;
    v_result := 'loss';
  END IF;

  -- CLV: (odd_inicial / odd_fechamento) - 1, positivo = pegou valor antes do mercado fechar
  IF NEW.closing_odd IS NOT NULL AND NEW.closing_odd > 0 AND v_odd > 0 THEN
    v_clv := ROUND((v_odd / NEW.closing_odd - 1)::NUMERIC, 4);
  END IF;

  -- Atualiza prediction_results com ROI e CLV
  NEW.roi := ROUND((v_profit / v_stake)::NUMERIC, 4);
  NEW.closing_line_value := v_clv;

  -- Atualiza a predição original
  UPDATE public.predictions
  SET 
    result = v_result,
    profit_loss = v_profit,
    updated_at = now()
  WHERE id = NEW.prediction_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_calculate_prediction_roi_clv ON public.prediction_results;
CREATE TRIGGER trg_calculate_prediction_roi_clv
  BEFORE INSERT OR UPDATE OF was_accurate, closing_odd ON public.prediction_results
  FOR EACH ROW
  EXECUTE FUNCTION public.calculate_prediction_roi_clv();

-- Recalcular para registros existentes
UPDATE public.prediction_results
SET was_accurate = was_accurate
WHERE roi IS NULL;
