-- Criar função RPC admin-only para envio seguro de notificações
CREATE OR REPLACE FUNCTION public.admin_send_notification(
  p_title TEXT,
  p_message TEXT,
  p_type TEXT DEFAULT 'announcement',
  p_audience TEXT DEFAULT 'all'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_ids UUID[];
  v_count INTEGER;
BEGIN
  -- Verificar se o usuário é admin
  IF NOT has_role(auth.uid(), 'admin') THEN
    RETURN jsonb_build_object('success', false, 'message', 'Acesso negado: apenas administradores podem enviar notificações');
  END IF;

  -- Validar inputs
  IF p_title IS NULL OR LENGTH(TRIM(p_title)) = 0 THEN
    RETURN jsonb_build_object('success', false, 'message', 'Título é obrigatório');
  END IF;

  IF p_message IS NULL OR LENGTH(TRIM(p_message)) = 0 THEN
    RETURN jsonb_build_object('success', false, 'message', 'Mensagem é obrigatória');
  END IF;

  -- Buscar usuários baseado no público-alvo
  CASE p_audience
    WHEN 'all' THEN
      SELECT ARRAY_AGG(id) INTO v_user_ids FROM profiles;
    WHEN 'premium' THEN
      SELECT ARRAY_AGG(user_id) INTO v_user_ids 
      FROM user_roles WHERE role = 'premium';
    WHEN 'elite' THEN
      SELECT ARRAY_AGG(user_id) INTO v_user_ids 
      FROM user_roles WHERE role = 'elite';
    WHEN 'free' THEN
      SELECT ARRAY_AGG(p.id) INTO v_user_ids 
      FROM profiles p
      WHERE NOT EXISTS (
        SELECT 1 FROM user_roles ur 
        WHERE ur.user_id = p.id 
        AND ur.role IN ('premium', 'elite')
      );
    ELSE
      RETURN jsonb_build_object('success', false, 'message', 'Público-alvo inválido');
  END CASE;

  -- Verificar se há usuários para notificar
  IF v_user_ids IS NULL OR array_length(v_user_ids, 1) IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Nenhum usuário encontrado para o público selecionado');
  END IF;

  -- Inserir notificações
  INSERT INTO user_notifications (user_id, title, message, type, is_read)
  SELECT 
    unnest(v_user_ids),
    TRIM(p_title),
    TRIM(p_message),
    p_type,
    false;

  GET DIAGNOSTICS v_count = ROW_COUNT;

  RETURN jsonb_build_object(
    'success', true, 
    'message', 'Notificações enviadas com sucesso',
    'count', v_count
  );
END;
$$;

-- Garantir search_path nas funções SECURITY DEFINER existentes que podem estar faltando
CREATE OR REPLACE FUNCTION public.generate_partnership_key()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

CREATE OR REPLACE FUNCTION public.increment_referral_uses()
RETURNS trigger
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