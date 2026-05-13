DELETE FROM public.predictions
WHERE created_at > NOW() - INTERVAL '24 hours'
  AND (
    justification LIKE '%acurácia histórica%'
    OR justification LIKE '%🎯 85% acurácia%'
    OR justification LIKE '%48.9% acurácia%'
    OR justification LIKE '%71.8% acurácia%'
  );