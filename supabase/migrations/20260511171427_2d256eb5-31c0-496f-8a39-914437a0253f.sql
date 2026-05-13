-- Tabela de auditoria
CREATE TABLE IF NOT EXISTS public.geocoding_cache_audit (
  id BIGSERIAL PRIMARY KEY,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  action TEXT NOT NULL,                -- INSERT/UPDATE/DELETE
  performed_by_role TEXT NOT NULL,     -- current_role
  performed_by_uid UUID,               -- auth.uid() se houver
  row_pk JSONB,                        -- chave/identificador da linha
  old_data JSONB,
  new_data JSONB
);

CREATE INDEX IF NOT EXISTS idx_gca_occurred_at ON public.geocoding_cache_audit(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_gca_role ON public.geocoding_cache_audit(performed_by_role);

ALTER TABLE public.geocoding_cache_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geocoding_cache_audit FORCE ROW LEVEL SECURITY;

-- Limpa policies antigas
DO $$
DECLARE pol RECORD;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename='geocoding_cache_audit' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.geocoding_cache_audit', pol.policyname);
  END LOOP;
END $$;

-- Apenas admins podem ler a auditoria
CREATE POLICY "Admins can read geocoding cache audit"
ON public.geocoding_cache_audit
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Bloqueio explícito de escrita por usuários (apenas service_role grava)
CREATE POLICY "Block writes from anon/authenticated"
ON public.geocoding_cache_audit
AS RESTRICTIVE
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);

REVOKE ALL ON public.geocoding_cache_audit FROM anon, PUBLIC;
REVOKE INSERT, UPDATE, DELETE ON public.geocoding_cache_audit FROM authenticated;
GRANT SELECT ON public.geocoding_cache_audit TO authenticated; -- filtrado por RLS (admin only)
GRANT ALL ON public.geocoding_cache_audit TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.geocoding_cache_audit_id_seq TO service_role;

-- Função de auditoria
CREATE OR REPLACE FUNCTION public.audit_geocoding_cache()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_role TEXT := current_user;
BEGIN
  BEGIN
    v_uid := auth.uid();
  EXCEPTION WHEN OTHERS THEN
    v_uid := NULL;
  END;

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.geocoding_cache_audit(action, performed_by_role, performed_by_uid, new_data)
    VALUES ('INSERT', v_role, v_uid, to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.geocoding_cache_audit(action, performed_by_role, performed_by_uid, old_data, new_data)
    VALUES ('UPDATE', v_role, v_uid, to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.geocoding_cache_audit(action, performed_by_role, performed_by_uid, old_data)
    VALUES ('DELETE', v_role, v_uid, to_jsonb(OLD));
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.audit_geocoding_cache() FROM PUBLIC, anon, authenticated;

-- Recriar trigger
DROP TRIGGER IF EXISTS trg_audit_geocoding_cache ON public.geocoding_cache;
CREATE TRIGGER trg_audit_geocoding_cache
AFTER INSERT OR UPDATE OR DELETE ON public.geocoding_cache
FOR EACH ROW EXECUTE FUNCTION public.audit_geocoding_cache();