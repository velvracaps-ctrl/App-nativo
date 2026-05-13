-- Add policy to allow trigger functions (SECURITY DEFINER) to insert notifications
-- This ensures the notify_new_follower trigger can create notifications for users being followed
CREATE POLICY "Sistema pode criar notificações via trigger"
ON public.user_notifications
FOR INSERT
WITH CHECK (true);

-- Drop the old restrictive insert policy
DROP POLICY IF EXISTS "user_notifications_insert_own" ON public.user_notifications;