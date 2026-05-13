
-- Esconder IDs do Stripe das tabelas package_purchases e tipster_subscriptions

-- 1) package_purchases: remover SELECT do dono na tabela base; criar view sem stripe_payment_intent_id
DROP POLICY IF EXISTS "Usuários podem ver suas compras" ON public.package_purchases;

CREATE OR REPLACE VIEW public.package_purchases_safe AS
SELECT id, user_id, package_id, amount_paid, status, expires_at, created_at, updated_at
FROM public.package_purchases
WHERE auth.uid() = user_id OR public.has_role(auth.uid(), 'admin');

REVOKE ALL ON public.package_purchases_safe FROM PUBLIC, anon;
GRANT SELECT ON public.package_purchases_safe TO authenticated;

-- 2) tipster_subscriptions: trocar SELECT do dono por SELECT só de admin; expor view sem stripe_subscription_id
DROP POLICY IF EXISTS "Subscribers can view own subscriptions" ON public.tipster_subscriptions;

CREATE POLICY "Admins can view all subscriptions"
  ON public.tipster_subscriptions FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE VIEW public.tipster_subscriptions_safe AS
SELECT id, subscriber_id, tipster_id, status, started_at, ends_at, created_at, updated_at
FROM public.tipster_subscriptions
WHERE auth.uid() = subscriber_id
   OR auth.uid() = tipster_id
   OR public.has_role(auth.uid(), 'admin');

REVOKE ALL ON public.tipster_subscriptions_safe FROM PUBLIC, anon;
GRANT SELECT ON public.tipster_subscriptions_safe TO authenticated;

COMMENT ON VIEW public.package_purchases_safe IS
  'Visão segura de package_purchases sem stripe_payment_intent_id. Use esta view no client.';
COMMENT ON VIEW public.tipster_subscriptions_safe IS
  'Visão segura de tipster_subscriptions sem stripe_subscription_id. Use esta view no client.';
