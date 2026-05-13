-- Garantir RLS habilitado
ALTER TABLE public.geocoding_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geocoding_cache FORCE ROW LEVEL SECURITY;

-- Remover policies antigas (se existirem)
DO $$
DECLARE pol RECORD;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename='geocoding_cache' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.geocoding_cache', pol.policyname);
  END LOOP;
END $$;

-- Policy explícita: nega acesso a anon e authenticated (sem qualquer USING true)
CREATE POLICY "Deny all access to anon and authenticated"
ON public.geocoding_cache
AS RESTRICTIVE
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);

-- Revogar qualquer GRANT residual
REVOKE ALL ON public.geocoding_cache FROM anon, authenticated, PUBLIC;

-- Garantir que apenas service_role tenha acesso pleno
GRANT ALL ON public.geocoding_cache TO service_role;