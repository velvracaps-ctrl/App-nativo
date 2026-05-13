CREATE OR REPLACE FUNCTION public.inspect_geocoding_cache_security()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  v_result JSONB;
BEGIN
  -- Apenas admins
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Access denied: admin role required';
  END IF;

  SELECT jsonb_build_object(
    'checked_at', now(),
    'tables', jsonb_build_object(
      'geocoding_cache', jsonb_build_object(
        'rls_enabled',     (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.geocoding_cache'::regclass),
        'rls_forced',      (SELECT relforcerowsecurity FROM pg_class WHERE oid = 'public.geocoding_cache'::regclass),
        'policies', COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'name', policyname,
            'permissive', permissive,
            'roles', roles,
            'cmd', cmd,
            'using', qual,
            'check', with_check
          )) FROM pg_policies WHERE schemaname='public' AND tablename='geocoding_cache'
        ), '[]'::jsonb),
        'grants', COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'grantee', grantee,
            'privilege', privilege_type
          ) ORDER BY grantee, privilege_type)
          FROM information_schema.role_table_grants
          WHERE table_schema='public' AND table_name='geocoding_cache'
        ), '[]'::jsonb),
        'triggers', COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'name', tgname,
            'function', p.proname,
            'enabled', NOT tgisinternal AND tgenabled <> 'D'
          ))
          FROM pg_trigger t
          JOIN pg_proc p ON p.oid = t.tgfoid
          WHERE t.tgrelid = 'public.geocoding_cache'::regclass
            AND NOT t.tgisinternal
        ), '[]'::jsonb)
      ),
      'geocoding_cache_audit', jsonb_build_object(
        'rls_enabled',  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.geocoding_cache_audit'::regclass),
        'rls_forced',   (SELECT relforcerowsecurity FROM pg_class WHERE oid = 'public.geocoding_cache_audit'::regclass),
        'policies', COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'name', policyname, 'permissive', permissive, 'roles', roles,
            'cmd', cmd, 'using', qual, 'check', with_check
          )) FROM pg_policies WHERE schemaname='public' AND tablename='geocoding_cache_audit'
        ), '[]'::jsonb),
        'grants', COALESCE((
          SELECT jsonb_agg(jsonb_build_object('grantee', grantee, 'privilege', privilege_type) ORDER BY grantee, privilege_type)
          FROM information_schema.role_table_grants
          WHERE table_schema='public' AND table_name='geocoding_cache_audit'
        ), '[]'::jsonb),
        'recent_audit_count_24h', (
          SELECT count(*) FROM public.geocoding_cache_audit WHERE occurred_at > now() - interval '24 hours'
        )
      )
    ),
    'expected', jsonb_build_object(
      'rls_enabled', true,
      'rls_forced', true,
      'no_grants_for', jsonb_build_array('anon'),
      'authenticated_geocoding_cache_grants', '[]'::jsonb,
      'authenticated_audit_grants', jsonb_build_array('SELECT')
    ),
    'verdict', CASE
      WHEN (SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid = 'public.geocoding_cache'::regclass)
       AND NOT EXISTS (
         SELECT 1 FROM information_schema.role_table_grants
         WHERE table_schema='public' AND table_name='geocoding_cache'
           AND grantee IN ('anon','authenticated','PUBLIC')
       )
      THEN 'OK'
      ELSE 'DRIFT_DETECTED'
    END
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.inspect_geocoding_cache_security() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.inspect_geocoding_cache_security() TO authenticated;