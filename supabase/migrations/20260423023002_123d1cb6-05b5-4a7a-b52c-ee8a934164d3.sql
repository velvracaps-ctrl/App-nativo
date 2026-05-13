-- Habilitar RLS na tabela realtime.messages (caso ainda não esteja)
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

-- Bloquear acesso anônimo: remover qualquer policy permissiva existente
DROP POLICY IF EXISTS "Authenticated users can subscribe to channels" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated users can send broadcasts" ON realtime.messages;
DROP POLICY IF EXISTS "Authenticated users can use presence" ON realtime.messages;

-- Permitir que apenas usuários autenticados se inscrevam em canais Realtime.
-- A filtragem real dos dados acontece via RLS nas tabelas de origem (postgres_changes),
-- garantindo que cada usuário só receba eventos de linhas que tem permissão de ver.
CREATE POLICY "Authenticated users can subscribe to channels"
ON realtime.messages
FOR SELECT
TO authenticated
USING (true);

-- Permitir que usuários autenticados enviem mensagens broadcast
CREATE POLICY "Authenticated users can send broadcasts"
ON realtime.messages
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Permitir uso de presence (necessário para canais com tracking de usuários online)
CREATE POLICY "Authenticated users can use presence"
ON realtime.messages
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);