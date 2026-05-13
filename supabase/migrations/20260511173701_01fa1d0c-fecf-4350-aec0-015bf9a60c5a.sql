CREATE OR REPLACE FUNCTION public.update_user_role_from_stripe(_user_id uuid, _product_id text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _new_role app_role;
BEGIN
  CASE _product_id
    WHEN 'prod_UUxedrUTebXD9k' THEN _new_role := 'premium';
    WHEN 'prod_UUxfgM2qmSRIzJ' THEN _new_role := 'premium';
    WHEN 'prod_UUxfph6eFR9nBk' THEN _new_role := 'elite';
    ELSE _new_role := 'user';
  END CASE;

  DELETE FROM public.user_roles
  WHERE user_id = _user_id
  AND role IN ('premium', 'elite');

  IF _new_role <> 'user' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_user_id, _new_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
END;
$function$;