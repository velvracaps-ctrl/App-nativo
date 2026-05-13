
-- Index para limpeza por tempo
CREATE INDEX IF NOT EXISTS idx_odds_history_recorded_at
  ON public.odds_history (recorded_at);

-- Função de limpeza em batch
CREATE OR REPLACE FUNCTION public.cleanup_old_odds_history(
  p_days_to_keep INTEGER DEFAULT 7,
  p_batch_size INTEGER DEFAULT 5000
) RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total INTEGER := 0;
  v_deleted INTEGER;
BEGIN
  LOOP
    WITH old_ids AS (
      SELECT id FROM public.odds_history
      WHERE recorded_at < (now() - (p_days_to_keep || ' days')::interval)
      LIMIT p_batch_size
    )
    DELETE FROM public.odds_history oh
    USING old_ids
    WHERE oh.id = old_ids.id;

    GET DIAGNOSTICS v_deleted = ROW_COUNT;
    v_total := v_total + v_deleted;
    EXIT WHEN v_deleted = 0 OR v_total >= 200000; -- cap por execução
  END LOOP;
  RETURN v_total;
END;
$$;
