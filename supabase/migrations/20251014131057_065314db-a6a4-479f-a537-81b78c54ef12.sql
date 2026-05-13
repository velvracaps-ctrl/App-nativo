-- Fix security warnings by setting search_path on functions

-- Drop and recreate increment_referral_uses with search_path
DROP TRIGGER IF EXISTS on_referral_use ON public.referral_uses;
DROP FUNCTION IF EXISTS increment_referral_uses();

CREATE OR REPLACE FUNCTION increment_referral_uses()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.referral_codes
  SET uses = uses + 1, updated_at = now()
  WHERE code = NEW.referral_code;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_referral_use
  AFTER INSERT ON public.referral_uses
  FOR EACH ROW
  EXECUTE FUNCTION increment_referral_uses();