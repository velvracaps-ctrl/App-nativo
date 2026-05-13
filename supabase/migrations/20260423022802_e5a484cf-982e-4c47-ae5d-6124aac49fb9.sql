-- Permitir que o service_role (usado por edge functions de pagamento) insira registros
DROP POLICY IF EXISTS "Service role can insert purchases" ON public.package_purchases;
CREATE POLICY "Service role can insert purchases"
ON public.package_purchases
FOR INSERT
TO service_role
WITH CHECK (true);

-- Bloquear inserções de clientes autenticados (compras devem passar pelo backend)
DROP POLICY IF EXISTS "Block client inserts on purchases" ON public.package_purchases;
CREATE POLICY "Block client inserts on purchases"
ON public.package_purchases
FOR INSERT
TO authenticated
WITH CHECK (false);

-- Permitir que admins atualizem registros (reconciliação, correções de status)
DROP POLICY IF EXISTS "Admins can update purchases" ON public.package_purchases;
CREATE POLICY "Admins can update purchases"
ON public.package_purchases
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Permitir que service_role atualize (webhooks Stripe atualizam status)
DROP POLICY IF EXISTS "Service role can update purchases" ON public.package_purchases;
CREATE POLICY "Service role can update purchases"
ON public.package_purchases
FOR UPDATE
TO service_role
USING (true)
WITH CHECK (true);

-- Permitir que admins excluam registros (casos excepcionais de reembolso/fraude)
DROP POLICY IF EXISTS "Admins can delete purchases" ON public.package_purchases;
CREATE POLICY "Admins can delete purchases"
ON public.package_purchases
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));