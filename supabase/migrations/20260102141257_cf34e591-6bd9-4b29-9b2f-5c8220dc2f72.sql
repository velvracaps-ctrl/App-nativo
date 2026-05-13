-- Create function to notify when someone follows a user
CREATE OR REPLACE FUNCTION public.notify_new_follower()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_follower_name TEXT;
BEGIN
  -- Get follower name
  SELECT COALESCE(full_name, 'Alguém') INTO v_follower_name
  FROM public.profiles
  WHERE id = NEW.follower_id;

  -- Create notification for the user being followed
  INSERT INTO public.user_notifications (
    user_id,
    title,
    message,
    type
  ) VALUES (
    NEW.tipster_id,
    '👤 Novo Seguidor!',
    v_follower_name || ' começou a seguir você.',
    'new_follower'
  );

  RETURN NEW;
END;
$$;

-- Create trigger for new followers
DROP TRIGGER IF EXISTS on_new_follower ON public.tipster_followers;
CREATE TRIGGER on_new_follower
  AFTER INSERT ON public.tipster_followers
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_follower();