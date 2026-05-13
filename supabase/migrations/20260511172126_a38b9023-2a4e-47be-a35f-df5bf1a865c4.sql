-- 1) telegram_channels: leitura só autenticado
DROP POLICY IF EXISTS "channels read all" ON public.telegram_channels;
CREATE POLICY "channels read authenticated"
ON public.telegram_channels
FOR SELECT
TO authenticated
USING (true);

-- 2) telegram_signal_history: leitura só autenticado
DROP POLICY IF EXISTS "tg_history read all" ON public.telegram_signal_history;
CREATE POLICY "tg_history read authenticated"
ON public.telegram_signal_history
FOR SELECT
TO authenticated
USING (true);

-- 3) worldcup_meetup_attendees: leitura só autenticado + INSERT exige user_id = auth.uid()
DROP POLICY IF EXISTS "Anyone can view meetup attendees" ON public.worldcup_meetup_attendees;
CREATE POLICY "Authenticated can view meetup attendees"
ON public.worldcup_meetup_attendees
FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Users can join meetups" ON public.worldcup_meetup_attendees;
CREATE POLICY "Users can join meetups"
ON public.worldcup_meetup_attendees
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);