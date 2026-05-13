-- Função para verificar follow mútuo (ambos se seguem)
CREATE OR REPLACE FUNCTION public.check_mutual_follow(user_a uuid, user_b uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tipster_followers tf1
    WHERE tf1.tipster_id = user_a AND tf1.follower_id = user_b
  ) AND EXISTS (
    SELECT 1 FROM public.tipster_followers tf2
    WHERE tf2.tipster_id = user_b AND tf2.follower_id = user_a
  );
$$;

-- Criar tabela de conversas para agrupar mensagens entre usuários
CREATE TABLE IF NOT EXISTS public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a uuid NOT NULL,
  user_b uuid NOT NULL,
  last_message_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_a, user_b),
  CONSTRAINT users_ordered CHECK (user_a < user_b)
);

-- Adicionar conversation_id na tabela user_messages se não existir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'user_messages' 
    AND column_name = 'conversation_id'
  ) THEN
    ALTER TABLE public.user_messages 
    ADD COLUMN conversation_id uuid REFERENCES public.conversations(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Habilitar RLS
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view own conversations" ON public.conversations;
DROP POLICY IF EXISTS "Users can create conversations with mutual follows" ON public.conversations;
DROP POLICY IF EXISTS "Users can send messages to mutual follows" ON public.user_messages;
DROP POLICY IF EXISTS "Users can view own messages" ON public.user_messages;
DROP POLICY IF EXISTS "Users can update own received messages" ON public.user_messages;

-- Policies para conversations
CREATE POLICY "Users can view own conversations"
ON public.conversations FOR SELECT
TO authenticated
USING (auth.uid() = user_a OR auth.uid() = user_b);

CREATE POLICY "Users can create conversations with mutual follows"
ON public.conversations FOR INSERT
TO authenticated
WITH CHECK (
  (auth.uid() = user_a OR auth.uid() = user_b)
  AND public.check_mutual_follow(user_a, user_b)
);

-- Policies para user_messages (apenas entre mutual follows)
CREATE POLICY "Users can view own messages"
ON public.user_messages FOR SELECT
TO authenticated
USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can send messages to mutual follows"
ON public.user_messages FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = sender_id
  AND public.check_mutual_follow(sender_id, recipient_id)
);

CREATE POLICY "Users can update own received messages"
ON public.user_messages FOR UPDATE
TO authenticated
USING (auth.uid() = recipient_id);

-- Função para criar/obter conversa
CREATE OR REPLACE FUNCTION public.get_or_create_conversation(other_user_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_conversation_id uuid;
  v_user_a uuid;
  v_user_b uuid;
BEGIN
  -- Ordenar IDs para garantir unicidade
  IF auth.uid() < other_user_id THEN
    v_user_a := auth.uid();
    v_user_b := other_user_id;
  ELSE
    v_user_a := other_user_id;
    v_user_b := auth.uid();
  END IF;
  
  -- Verificar follow mútuo
  IF NOT public.check_mutual_follow(auth.uid(), other_user_id) THEN
    RAISE EXCEPTION 'Mutual follow required to start conversation';
  END IF;
  
  -- Tentar encontrar conversa existente
  SELECT id INTO v_conversation_id
  FROM public.conversations
  WHERE user_a = v_user_a AND user_b = v_user_b;
  
  -- Criar se não existir
  IF v_conversation_id IS NULL THEN
    INSERT INTO public.conversations (user_a, user_b)
    VALUES (v_user_a, v_user_b)
    RETURNING id INTO v_conversation_id;
  END IF;
  
  RETURN v_conversation_id;
END;
$$;

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_conversations_users ON public.conversations(user_a, user_b);
CREATE INDEX IF NOT EXISTS idx_user_messages_conversation ON public.user_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_user_messages_recipient ON public.user_messages(recipient_id, is_read);
CREATE INDEX IF NOT EXISTS idx_tipster_followers_mutual ON public.tipster_followers(tipster_id, follower_id);