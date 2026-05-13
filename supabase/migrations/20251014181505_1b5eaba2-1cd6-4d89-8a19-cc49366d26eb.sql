-- =========================================
-- CORREÇÕES DE SEGURANÇA CRÍTICAS
-- =========================================

-- 1. CORRIGIR TABELA PROFILES (emails expostos)
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver seu próprio perfil" ON public.profiles;
DROP POLICY IF EXISTS "Usuários podem atualizar seu próprio perfil" ON public.profiles;

-- Adicionar políticas corretas
CREATE POLICY "profiles_select_own"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "profiles_update_own"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- 2. CORRIGIR TABELA VIRTUAL_WALLETS (dados financeiros expostos)
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver sua própria carteira" ON public.virtual_wallets;
DROP POLICY IF EXISTS "Usuários podem atualizar sua própria carteira" ON public.virtual_wallets;
DROP POLICY IF EXISTS "Carteira é criada automaticamente no signup" ON public.virtual_wallets;

-- Adicionar políticas corretas
CREATE POLICY "virtual_wallets_select_own"
ON public.virtual_wallets
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "virtual_wallets_update_own"
ON public.virtual_wallets
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "virtual_wallets_insert_own"
ON public.virtual_wallets
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 3. CORRIGIR TABELA VIRTUAL_BETS (histórico de apostas exposto)
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver suas próprias apostas" ON public.virtual_bets;
DROP POLICY IF EXISTS "Usuários podem criar apostas" ON public.virtual_bets;

-- Adicionar políticas corretas
CREATE POLICY "virtual_bets_select_own"
ON public.virtual_bets
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "virtual_bets_insert_own"
ON public.virtual_bets
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 4. CORRIGIR TABELA USER_NOTIFICATIONS (notificações expostas)
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver suas próprias notificações" ON public.user_notifications;
DROP POLICY IF EXISTS "Usuários podem atualizar suas próprias notificações" ON public.user_notifications;
DROP POLICY IF EXISTS "Sistema pode criar notificações" ON public.user_notifications;

-- Adicionar políticas corretas
CREATE POLICY "user_notifications_select_own"
ON public.user_notifications
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "user_notifications_update_own"
ON public.user_notifications
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_notifications_insert_own"
ON public.user_notifications
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 5. CORRIGIR TABELA PARTNERSHIP_KEYS (chaves expostas)
-- Remover políticas antigas
DROP POLICY IF EXISTS "Admins podem ver todas as chaves" ON public.partnership_keys;
DROP POLICY IF EXISTS "Admins podem criar chaves" ON public.partnership_keys;
DROP POLICY IF EXISTS "Admins podem atualizar chaves" ON public.partnership_keys;
DROP POLICY IF EXISTS "Admins podem deletar chaves" ON public.partnership_keys;

-- Adicionar políticas corretas (somente admins)
CREATE POLICY "partnership_keys_select_admin"
ON public.partnership_keys
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "partnership_keys_insert_admin"
ON public.partnership_keys
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND created_by = auth.uid());

CREATE POLICY "partnership_keys_update_admin"
ON public.partnership_keys
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "partnership_keys_delete_admin"
ON public.partnership_keys
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- 6. CORRIGIR TABELA REFERRAL_CODES
-- Remover políticas antigas
DROP POLICY IF EXISTS "Users can view their own referral code" ON public.referral_codes;
DROP POLICY IF EXISTS "Users can create their own referral code" ON public.referral_codes;
DROP POLICY IF EXISTS "Users can update their own referral code" ON public.referral_codes;

-- Adicionar políticas corretas
CREATE POLICY "referral_codes_select_own"
ON public.referral_codes
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "referral_codes_insert_own"
ON public.referral_codes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "referral_codes_update_own"
ON public.referral_codes
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 7. CORRIGIR TABELA REFERRAL_USES
-- Remover políticas antigas
DROP POLICY IF EXISTS "Users can view their referrals" ON public.referral_uses;

-- Adicionar políticas corretas
CREATE POLICY "referral_uses_select_own"
ON public.referral_uses
FOR SELECT
TO authenticated
USING (auth.uid() = referrer_id OR auth.uid() = referred_id);

-- 8. CORRIGIR TABELA FAVORITES
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver seus próprios favoritos" ON public.favorites;
DROP POLICY IF EXISTS "Usuários podem criar favoritos" ON public.favorites;
DROP POLICY IF EXISTS "Usuários podem deletar seus próprios favoritos" ON public.favorites;

-- Adicionar políticas corretas
CREATE POLICY "favorites_select_own"
ON public.favorites
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "favorites_insert_own"
ON public.favorites
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "favorites_delete_own"
ON public.favorites
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- 9. CORRIGIR TABELA NOTIFICATION_PREFERENCES
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver suas próprias preferências" ON public.notification_preferences;
DROP POLICY IF EXISTS "Usuários podem criar suas próprias preferências" ON public.notification_preferences;
DROP POLICY IF EXISTS "Usuários podem atualizar suas próprias preferências" ON public.notification_preferences;

-- Adicionar políticas corretas
CREATE POLICY "notification_preferences_select_own"
ON public.notification_preferences
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "notification_preferences_insert_own"
ON public.notification_preferences
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "notification_preferences_update_own"
ON public.notification_preferences
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 10. CORRIGIR TABELA USER_ONBOARDING
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver seu próprio onboarding" ON public.user_onboarding;
DROP POLICY IF EXISTS "Usuários podem criar seu próprio onboarding" ON public.user_onboarding;
DROP POLICY IF EXISTS "Usuários podem atualizar seu próprio onboarding" ON public.user_onboarding;

-- Adicionar políticas corretas
CREATE POLICY "user_onboarding_select_own"
ON public.user_onboarding
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "user_onboarding_insert_own"
ON public.user_onboarding
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_onboarding_update_own"
ON public.user_onboarding
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 11. CORRIGIR TABELA USER_ROLES
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver suas próprias roles" ON public.user_roles;

-- Adicionar políticas corretas
CREATE POLICY "user_roles_select_own"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 12. CORRIGIR TABELA USER_BADGES
-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver seus próprios badges" ON public.user_badges;
DROP POLICY IF EXISTS "Sistema pode atribuir badges" ON public.user_badges;

-- Adicionar políticas corretas
CREATE POLICY "user_badges_select_own"
ON public.user_badges
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "user_badges_insert_system"
ON public.user_badges
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);