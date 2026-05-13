-- Corrigir última policy permissiva
DROP POLICY IF EXISTS "Sistema pode atualizar views" ON public.news_articles;

-- Apenas admins podem atualizar artigos
CREATE POLICY "Admins update news"
ON public.news_articles FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));