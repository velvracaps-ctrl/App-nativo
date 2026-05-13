-- Make profiles publicly viewable for public profile feature
CREATE POLICY "Perfis são públicos para visualização" 
ON public.profiles 
FOR SELECT 
USING (true);

-- Allow users to see badges of other users
DROP POLICY IF EXISTS "user_badges_select_own" ON public.user_badges;
CREATE POLICY "Badges são públicos" 
ON public.user_badges 
FOR SELECT 
USING (true);