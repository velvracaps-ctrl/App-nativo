
-- Criar bucket público para ícones customizados do app
INSERT INTO storage.buckets (id, name, public)
VALUES ('app-icons', 'app-icons', true)
ON CONFLICT (id) DO NOTHING;

-- Política: qualquer pessoa pode ler (bucket é público)
CREATE POLICY "App icons are publicly readable"
ON storage.objects FOR SELECT
USING (bucket_id = 'app-icons');

-- Política: apenas administradores podem fazer upload/atualizar
CREATE POLICY "Admins can upload app icons"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'app-icons'
  AND has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can update app icons"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'app-icons'
  AND has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can delete app icons"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'app-icons'
  AND has_role(auth.uid(), 'admin'::app_role)
);
