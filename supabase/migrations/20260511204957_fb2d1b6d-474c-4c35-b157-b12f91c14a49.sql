
-- Recriar views como security_invoker
DROP VIEW IF EXISTS public.package_purchases_safe;
DROP VIEW IF EXISTS public.tipster_subscriptions_safe;

CREATE VIEW public.package_purchases_safe
WITH (security_invoker = on) AS
SELECT id, user_id, package_id, amount_paid, status, expires_at, created_at, updated_at
FROM public.package_purchases;

CREATE VIEW public.tipster_subscriptions_safe
WITH (security_invoker = on) AS
SELECT id, subscriber_id, tipster_id, status, started_at, ends_at, created_at, updated_at
FROM public.tipster_subscriptions;

REVOKE ALL ON public.package_purchases_safe FROM PUBLIC, anon;
REVOKE ALL ON public.tipster_subscriptions_safe FROM PUBLIC, anon;
GRANT SELECT ON public.package_purchases_safe TO authenticated;
GRANT SELECT ON public.tipster_subscriptions_safe TO authenticated;

-- Restaurar policies de SELECT do dono na tabela base (a view security_invoker depende disso)
CREATE POLICY "Usuários podem ver suas compras"
  ON public.package_purchases FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all subscriptions" ON public.tipster_subscriptions;
CREATE POLICY "Subscribers can view own subscriptions"
  ON public.tipster_subscriptions FOR SELECT
  TO authenticated
  USING (
    auth.uid() = subscriber_id
    OR auth.uid() = tipster_id
    OR public.has_role(auth.uid(), 'admin')
  );

-- Revogar acesso de coluna ao stripe_payment_intent_id e stripe_subscription_id
REVOKE SELECT (stripe_payment_intent_id) ON public.package_purchases FROM authenticated, anon, PUBLIC;
REVOKE SELECT (stripe_subscription_id)   ON public.tipster_subscriptions FROM authenticated, anon, PUBLIC;

-- Garantir que admins/serviço continuam tendo acesso completo (via policy de admin já existente + service_role bypass)
GRANT SELECT ON public.package_purchases TO service_role;
GRANT SELECT ON public.tipster_subscriptions TO service_role;
