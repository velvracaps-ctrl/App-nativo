-- Adicionar WITH CHECK à política de UPDATE para permitir upsert pelo admin
DROP POLICY IF EXISTS "Admins can update app icons" ON storage.objects;

CREATE POLICY "Admins can update app icons"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'app-icons'
  AND has_role(auth.uid(), 'admin'::app_role)
)
WITH CHECK (
  bucket_id = 'app-icons'
  AND has_role(auth.uid(), 'admin'::app_role)
);