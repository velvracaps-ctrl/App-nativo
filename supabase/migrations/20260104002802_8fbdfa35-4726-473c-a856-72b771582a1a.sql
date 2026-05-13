-- Drop the existing check constraint
ALTER TABLE public.user_notifications DROP CONSTRAINT IF EXISTS user_notifications_type_check;

-- Add updated check constraint with ALL notification types
ALTER TABLE public.user_notifications ADD CONSTRAINT user_notifications_type_check 
CHECK (type IN (
  'match_starting', 
  'probability_change', 
  'bet_result', 
  'system', 
  'new_follower',
  'battle_accepted',
  'battle_won',
  'battle_lost',
  'battle_challenge',
  'prediction_alert'
));