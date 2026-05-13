
-- Hide Stripe IDs from public via column-level revokes
REVOKE SELECT (stripe_price_id, stripe_product_id) ON public.tipster_profiles FROM anon, authenticated;
REVOKE SELECT (stripe_price_id, stripe_product_id) ON public.tip_packages FROM anon, authenticated;

-- Tighten tipster_subscriptions: remove tipster-can-see-all-subscribers policy
DROP POLICY IF EXISTS "Usuários podem ver suas próprias assinaturas" ON public.tipster_subscriptions;
-- Also hide stripe_subscription_id from any client
REVOKE SELECT (stripe_subscription_id) ON public.tipster_subscriptions FROM anon, authenticated;

-- Restrict telegram operational tables to admins
DROP POLICY IF EXISTS "tg_history read authenticated" ON public.telegram_signal_history;
CREATE POLICY "tg_history admin read" ON public.telegram_signal_history
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "channels read authenticated" ON public.telegram_channels;
CREATE POLICY "channels admin read" ON public.telegram_channels
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
