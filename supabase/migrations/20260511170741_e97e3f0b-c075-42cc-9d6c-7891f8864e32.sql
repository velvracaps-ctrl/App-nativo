-- ============================================
-- 1) Esconder campos Stripe de leitura pública
-- ============================================
-- tipster_profiles: revogar SELECT em colunas Stripe
REVOKE SELECT (stripe_product_id, stripe_price_id) ON public.tipster_profiles FROM anon, authenticated;

-- tip_packages: revogar SELECT em colunas Stripe
REVOKE SELECT (stripe_product_id, stripe_price_id) ON public.tip_packages FROM anon, authenticated;

-- ============================================
-- 2) telegram_conversion_events: exigir ownership
-- ============================================
DROP POLICY IF EXISTS "tg_conv insert all" ON public.telegram_conversion_events;

CREATE POLICY "tg_conv insert own"
  ON public.telegram_conversion_events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = app_user_id);

-- ============================================
-- 3) Revogar EXECUTE público de funções internas
--    (triggers continuam funcionando — não dependem de EXECUTE grant)
-- ============================================

-- Helpers/triggers internos
REVOKE EXECUTE ON FUNCTION public.consolidate_pending_validations() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recalculate_accuracy_metrics() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recalculate_advanced_metrics() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_user_role_from_stripe(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_send_notification(text, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_agent_run(text, uuid, jsonb, numeric, integer, boolean, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_old_odds_history(integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_old_finished_matches(integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_agent_weights() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.generate_partnership_key() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_active_push_tokens(uuid[]) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.classify_prediction_values(numeric, numeric, text, text, numeric, numeric, numeric) FROM PUBLIC, anon, authenticated;

-- Triggers puros (revogar RPC; trigger continua disparando)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_role() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_wallet() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_post_like_count() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_battle_accepted() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_battle_challenge() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_new_follower() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.auto_validate_finished_match() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_worldcup_ai_prediction() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.tg_classify_prediction() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.matches_normalize_status_trigger() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_waitlist_position() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.increment_referral_uses() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_betting_heat_map() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.calculate_prediction_roi_clv() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.increment_post_comments(uuid) FROM PUBLIC, anon, authenticated;

-- Helpers determinísticos (não precisam ser RPC públicos)
REVOKE EXECUTE ON FUNCTION public.calculate_brier_score(numeric, boolean) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.determine_card_rarity(boolean, boolean, boolean) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.calculate_prophet_level(numeric) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.normalize_match_status(text) FROM PUBLIC, anon, authenticated;

-- ============================================
-- 4) Garantir que funções públicas continuem acessíveis
-- ============================================
GRANT EXECUTE ON FUNCTION public.check_username_available(text, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_profile(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_profile_info(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_leaderboard(integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_partnership_key(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_or_create_conversation(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_roles(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_mutual_follow(uuid, uuid) TO authenticated;