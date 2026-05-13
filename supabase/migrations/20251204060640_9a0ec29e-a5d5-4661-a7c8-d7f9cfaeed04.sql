-- Fix handle_updated_at function search_path
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$;

-- Fix calculate_brier_score function search_path
CREATE OR REPLACE FUNCTION public.calculate_brier_score(predicted_prob numeric, actual_result boolean)
RETURNS numeric
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $function$
BEGIN
  RETURN POWER(predicted_prob - CASE WHEN actual_result THEN 1 ELSE 0 END, 2);
END;
$function$;