-- Corrigir search_path da função handle_new_user_wallet com CASCADE
DROP FUNCTION IF EXISTS public.handle_new_user_wallet() CASCADE;

CREATE FUNCTION public.handle_new_user_wallet()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.virtual_wallets (user_id, balance, initial_balance)
  VALUES (NEW.id, 1000.00, 1000.00);
  RETURN NEW;
END;
$$;

-- Recriar o trigger
CREATE TRIGGER on_auth_user_created_wallet
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_wallet();