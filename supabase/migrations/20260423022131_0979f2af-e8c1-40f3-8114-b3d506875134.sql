
-- ============================================================
-- 1. WORLDCUP PROPHET RANKINGS
-- ============================================================
DROP POLICY IF EXISTS "Users can manage their own ranking" ON public.worldcup_prophet_rankings;
DROP POLICY IF EXISTS "Authenticated users manage own ranking" ON public.worldcup_prophet_rankings;
DROP POLICY IF EXISTS "Anyone can view rankings" ON public.worldcup_prophet_rankings;
DROP POLICY IF EXISTS "Anyone can view prophet rankings" ON public.worldcup_prophet_rankings;
DROP POLICY IF EXISTS "Admins can insert prophet rankings" ON public.worldcup_prophet_rankings;
DROP POLICY IF EXISTS "Admins can update prophet rankings" ON public.worldcup_prophet_rankings;
DROP POLICY IF EXISTS "Admins can delete prophet rankings" ON public.worldcup_prophet_rankings;

CREATE POLICY "Anyone can view prophet rankings"
ON public.worldcup_prophet_rankings
FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Admins can insert prophet rankings"
ON public.worldcup_prophet_rankings
FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update prophet rankings"
ON public.worldcup_prophet_rankings
FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete prophet rankings"
ON public.worldcup_prophet_rankings
FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- 2. PACKAGE PURCHASES
-- ============================================================
DROP POLICY IF EXISTS "Users can insert their own purchases" ON public.package_purchases;
DROP POLICY IF EXISTS "Users can update their own purchases" ON public.package_purchases;
DROP POLICY IF EXISTS "Users can delete their own purchases" ON public.package_purchases;
DROP POLICY IF EXISTS "Admins can manage purchases" ON public.package_purchases;

CREATE POLICY "Admins can manage purchases"
ON public.package_purchases
FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- 3. USER BADGES
-- ============================================================
DROP POLICY IF EXISTS "User badges are viewable by everyone" ON public.user_badges;
DROP POLICY IF EXISTS "Public can view user badges" ON public.user_badges;
DROP POLICY IF EXISTS "Anyone can view user badges" ON public.user_badges;
DROP POLICY IF EXISTS "Authenticated users can view badges" ON public.user_badges;

CREATE POLICY "Authenticated users can view badges"
ON public.user_badges
FOR SELECT TO authenticated USING (true);

-- ============================================================
-- 4. POST LIKES
-- ============================================================
DROP POLICY IF EXISTS "Post likes are viewable by everyone" ON public.post_likes;
DROP POLICY IF EXISTS "Anyone can view post likes" ON public.post_likes;
DROP POLICY IF EXISTS "Public can view post likes" ON public.post_likes;
DROP POLICY IF EXISTS "Authenticated users can view post likes" ON public.post_likes;

CREATE POLICY "Authenticated users can view post likes"
ON public.post_likes
FOR SELECT TO authenticated USING (true);

-- ============================================================
-- 5. POST COMMENTS
-- ============================================================
DROP POLICY IF EXISTS "Post comments are viewable by everyone" ON public.post_comments;
DROP POLICY IF EXISTS "Anyone can view post comments" ON public.post_comments;
DROP POLICY IF EXISTS "Public can view post comments" ON public.post_comments;
DROP POLICY IF EXISTS "Authenticated users can view post comments" ON public.post_comments;

CREATE POLICY "Authenticated users can view post comments"
ON public.post_comments
FOR SELECT TO authenticated USING (true);

-- ============================================================
-- 6. TOURNAMENT PARTICIPANTS
-- ============================================================
DROP POLICY IF EXISTS "Tournament participants are viewable by everyone" ON public.tournament_participants;
DROP POLICY IF EXISTS "Anyone can view participants" ON public.tournament_participants;
DROP POLICY IF EXISTS "Public can view participants" ON public.tournament_participants;
DROP POLICY IF EXISTS "Authenticated users can view tournament participants" ON public.tournament_participants;

CREATE POLICY "Authenticated users can view tournament participants"
ON public.tournament_participants
FOR SELECT TO authenticated USING (true);

-- ============================================================
-- 7. TIPSTER SUBSCRIPTIONS
-- ============================================================
DROP POLICY IF EXISTS "Subscribers and tipsters can view subscriptions" ON public.tipster_subscriptions;
DROP POLICY IF EXISTS "Users can view their tipster subscriptions" ON public.tipster_subscriptions;
DROP POLICY IF EXISTS "View own subscriptions" ON public.tipster_subscriptions;
DROP POLICY IF EXISTS "Subscribers can view own subscriptions" ON public.tipster_subscriptions;

CREATE POLICY "Subscribers can view own subscriptions"
ON public.tipster_subscriptions
FOR SELECT TO authenticated
USING (auth.uid() = subscriber_id OR public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- 8. WORLDCUP STADIUM ATMOSPHERE
-- ============================================================
DROP POLICY IF EXISTS "Anyone can insert stadium atmosphere" ON public.worldcup_stadium_atmosphere;
DROP POLICY IF EXISTS "Authenticated users can insert atmosphere" ON public.worldcup_stadium_atmosphere;
DROP POLICY IF EXISTS "Only admins can insert atmosphere" ON public.worldcup_stadium_atmosphere;
DROP POLICY IF EXISTS "Only admins can update atmosphere" ON public.worldcup_stadium_atmosphere;
DROP POLICY IF EXISTS "Only admins can delete atmosphere" ON public.worldcup_stadium_atmosphere;

CREATE POLICY "Only admins can insert atmosphere"
ON public.worldcup_stadium_atmosphere
FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can update atmosphere"
ON public.worldcup_stadium_atmosphere
FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can delete atmosphere"
ON public.worldcup_stadium_atmosphere
FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- 9. REALTIME MESSAGES
-- ============================================================
ALTER TABLE IF EXISTS realtime.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated can read realtime" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated users can subscribe to realtime" ON realtime.messages;
DROP POLICY IF EXISTS "Users can read own realtime topics" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated users can subscribe to realtime channels" ON realtime.messages;

CREATE POLICY "Authenticated users can subscribe to realtime channels"
ON realtime.messages
FOR SELECT TO authenticated
USING (true);
