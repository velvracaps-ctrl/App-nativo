-- Indexes para acelerar consultas frequentes
CREATE INDEX IF NOT EXISTS idx_matches_status ON public.matches(status);
CREATE INDEX IF NOT EXISTS idx_matches_match_date ON public.matches(match_date);
CREATE INDEX IF NOT EXISTS idx_matches_status_date ON public.matches(status, match_date);
CREATE INDEX IF NOT EXISTS idx_matches_fixture_id ON public.matches(fixture_id);
CREATE INDEX IF NOT EXISTS idx_matches_home_team ON public.matches(home_team);

CREATE INDEX IF NOT EXISTS idx_predictions_match_id ON public.predictions(match_id);
CREATE INDEX IF NOT EXISTS idx_predictions_probability ON public.predictions(probability DESC);

CREATE INDEX IF NOT EXISTS idx_prediction_results_match_id ON public.prediction_results(match_id);
CREATE INDEX IF NOT EXISTS idx_prediction_results_prediction_id ON public.prediction_results(prediction_id);

CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id ON public.user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_is_read ON public.user_notifications(user_id, is_read);

CREATE INDEX IF NOT EXISTS idx_virtual_bets_user_id ON public.virtual_bets(user_id);
CREATE INDEX IF NOT EXISTS idx_virtual_bets_match_id ON public.virtual_bets(match_id);

CREATE INDEX IF NOT EXISTS idx_community_posts_created ON public.community_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_posts_user ON public.community_posts(user_id);