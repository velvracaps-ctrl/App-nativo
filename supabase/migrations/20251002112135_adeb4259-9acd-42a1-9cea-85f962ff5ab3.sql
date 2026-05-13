-- Corrigir search_path da função
DROP FUNCTION IF EXISTS public.update_user_role_from_stripe(uuid, text);

CREATE FUNCTION public.update_user_role_from_stripe(
  _user_id uuid,
  _product_id text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _new_role app_role;
BEGIN
  -- Determinar role baseado no product_id
  CASE _product_id
    WHEN 'prod_TA4QSC6JElN9LW' THEN _new_role := 'premium';
    WHEN 'prod_TA4QuaXCJx3oGC' THEN _new_role := 'elite';
    ELSE _new_role := 'user';
  END CASE;

  -- Remover roles antigas (premium/elite) mas manter 'user'
  DELETE FROM public.user_roles 
  WHERE user_id = _user_id 
  AND role IN ('premium', 'elite');

  -- Adicionar nova role se não for 'user' (já existe por padrão)
  IF _new_role != 'user' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_user_id, _new_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
END;
$$;