-- Correção de search_path para funções de segurança
-- Atualizar funções existentes para incluir SET search_path

-- 1. Função update_updated_at_column (usada em triggers)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Função has_role (crítica para RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT exists (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- 3. Ativar proteção contra senhas vazadas
-- Nota: Isso deve ser feito via configuração de autenticação
COMMENT ON SCHEMA public IS 'Correções de segurança aplicadas - search_path definido em funções críticas';