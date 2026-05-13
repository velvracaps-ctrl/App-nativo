-- Create function to notify challenger when battle is accepted
CREATE OR REPLACE FUNCTION public.notify_battle_accepted()
RETURNS TRIGGER AS $$
BEGIN
  -- Only trigger when status changes to 'active' (battle accepted)
  IF NEW.status = 'active' AND (OLD.status IS NULL OR OLD.status = 'pending') THEN
    INSERT INTO public.user_notifications (
      user_id,
      title,
      message,
      type,
      match_id
    ) VALUES (
      NEW.challenger_id,
      '⚔️ Desafio Aceito!',
      'Seu desafio de batalha foi aceito! A disputa começou.',
      'battle_accepted',
      NEW.match_id
    );
  END IF;
  
  -- Notify when battle is completed
  IF NEW.status = 'completed' AND OLD.status = 'active' AND NEW.winner_id IS NOT NULL THEN
    -- Notify winner
    INSERT INTO public.user_notifications (
      user_id,
      title,
      message,
      type,
      match_id
    ) VALUES (
      NEW.winner_id,
      '🏆 Você Venceu!',
      'Parabéns! Você venceu a batalha e ganhou ' || NEW.stake_amount || ' moedas!',
      'battle_won',
      NEW.match_id
    );
    
    -- Notify loser
    INSERT INTO public.user_notifications (
      user_id,
      title,
      message,
      type,
      match_id
    ) VALUES (
      CASE WHEN NEW.winner_id = NEW.challenger_id THEN NEW.opponent_id ELSE NEW.challenger_id END,
      '😔 Batalha Perdida',
      'Você perdeu a batalha. Tente novamente na próxima!',
      'battle_lost',
      NEW.match_id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for battle notifications
DROP TRIGGER IF EXISTS trigger_battle_notifications ON public.battles;
CREATE TRIGGER trigger_battle_notifications
  AFTER UPDATE ON public.battles
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_battle_accepted();

-- Also add trigger for new challenge notifications (when someone creates a battle targeting a specific user)
CREATE OR REPLACE FUNCTION public.notify_battle_challenge()
RETURNS TRIGGER AS $$
BEGIN
  -- Only trigger when a specific opponent is targeted
  IF NEW.opponent_id IS NOT NULL AND NEW.status = 'pending' THEN
    INSERT INTO public.user_notifications (
      user_id,
      title,
      message,
      type,
      match_id
    ) VALUES (
      NEW.opponent_id,
      '⚔️ Novo Desafio!',
      'Você recebeu um desafio de batalha! ' || NEW.stake_amount || ' moedas em jogo.',
      'battle_challenge',
      NEW.match_id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for new challenge
DROP TRIGGER IF EXISTS trigger_battle_challenge ON public.battles;
CREATE TRIGGER trigger_battle_challenge
  AFTER INSERT ON public.battles
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_battle_challenge();