INSERT INTO storage.buckets (id, name, public)
VALUES ('telegram-cards', 'telegram-cards', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE POLICY "Public read telegram cards"
ON storage.objects FOR SELECT
USING (bucket_id = 'telegram-cards');