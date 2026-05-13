-- Criar tabela de chaves de parceria vitalícias
CREATE TABLE IF NOT EXISTS public.partnership_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_code TEXT UNIQUE NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  used_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_partnership_keys_key_code ON public.partnership_keys(key_code);
CREATE INDEX IF NOT EXISTS idx_partnership_keys_used_by ON public.partnership_keys(used_by);
CREATE INDEX IF NOT EXISTS idx_partnership_keys_created_by ON public.partnership_keys(created_by);

-- Enable RLS
ALTER TABLE public.partnership_keys ENABLE ROW LEVEL SECURITY;

-- Policies: Apenas admins podem ver e gerenciar chaves
CREATE POLICY "Admins podem ver todas as chaves"
  ON public.partnership_keys
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem criar chaves"
  ON public.partnership_keys
  FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin') AND created_by = auth.uid());

CREATE POLICY "Admins podem atualizar chaves"
  ON public.partnership_keys
  FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem deletar chaves"
  ON public.partnership_keys
  FOR DELETE
  USING (has_role(auth.uid(), 'admin'));

-- Trigger para atualizar updated_at
CREATE TRIGGER update_partnership_keys_updated_at
  BEFORE UPDATE ON public.partnership_keys
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Função para gerar código de chave único
CREATE OR REPLACE FUNCTION public.generate_partnership_key()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_key TEXT;
  key_exists BOOLEAN;
BEGIN
  LOOP
    -- Gerar chave no formato: PARTNER-XXXX-XXXX-XXXX
    new_key := 'PARTNER-' || 
               SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 4) || '-' ||
               SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 4) || '-' ||
               SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 4);
    new_key := UPPER(new_key);
    
    -- Verificar se já existe
    SELECT EXISTS(SELECT 1 FROM public.partnership_keys WHERE key_code = new_key) INTO key_exists;
    
    EXIT WHEN NOT key_exists;
  END LOOP;
  
  RETURN new_key;
END;
$$;

-- Função para aplicar chave de parceria (dar acesso vitalício)
CREATE OR REPLACE FUNCTION public.apply_partnership_key(p_key_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_key_record RECORD;
  v_user_id UUID;
BEGIN
  -- Pegar ID do usuário atual
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Usuário não autenticado');
  END IF;
  
  -- Buscar chave
  SELECT * INTO v_key_record
  FROM public.partnership_keys
  WHERE key_code = UPPER(TRIM(p_key_code))
  FOR UPDATE;
  
  -- Validações
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Chave inválida');
  END IF;
  
  IF NOT v_key_record.is_active THEN
    RETURN jsonb_build_object('success', false, 'message', 'Chave desativada');
  END IF;
  
  IF v_key_record.used_by IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Chave já foi utilizada');
  END IF;
  
  -- Marcar chave como usada
  UPDATE public.partnership_keys
  SET used_by = v_user_id,
      used_at = now(),
      updated_at = now()
  WHERE id = v_key_record.id;
  
  -- Remover role 'user' comum e adicionar 'elite' (acesso vitalício máximo)
  DELETE FROM public.user_roles 
  WHERE user_id = v_user_id 
  AND role IN ('user', 'premium');
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_user_id, 'elite')
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN jsonb_build_object(
    'success', true, 
    'message', 'Chave aplicada com sucesso! Você agora tem acesso Elite vitalício.',
    'key_description', v_key_record.description
  );
END;
$$;