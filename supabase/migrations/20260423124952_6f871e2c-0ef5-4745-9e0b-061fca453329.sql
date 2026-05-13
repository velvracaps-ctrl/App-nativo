-- Restaurar política de leitura pública do bucket app-icons
DROP POLICY IF EXISTS "App icons are publicly readable" ON storage.objects;

CREATE POLICY "App icons are publicly readable"
ON storage.objects FOR SELECT
USING (bucket_id = 'app-icons');