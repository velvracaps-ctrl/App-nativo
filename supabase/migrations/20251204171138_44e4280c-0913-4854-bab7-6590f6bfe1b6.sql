-- Adicionar prediction_alert à constraint de tipos de notificação
ALTER TABLE user_notifications DROP CONSTRAINT IF EXISTS user_notifications_type_check;
ALTER TABLE user_notifications ADD CONSTRAINT user_notifications_type_check 
  CHECK (type IN (
    'match_starting', 
    'probability_change', 
    'bet_result', 
    'system',
    'battle_challenge',
    'battle_accepted',
    'battle_won',
    'battle_lost',
    'prediction_hit',
    'goal_alert',
    'red_card_alert',
    'prediction_alert',
    'value_bet_alert',
    'live_update'
  ));