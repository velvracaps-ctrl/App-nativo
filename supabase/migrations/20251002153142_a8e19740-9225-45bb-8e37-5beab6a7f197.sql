-- Corrigir search_path nas funções de parceria para segurança

-- Função para gerar código de chave único (com search_path seguro)
CREATE OR REPLACE FUNCTION public.generate_partnership_key()
RETURNS TEXT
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