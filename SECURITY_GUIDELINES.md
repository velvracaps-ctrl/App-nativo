# 🔒 Diretrizes de Segurança do Projeto

## ⚠️ REGRAS CRÍTICAS - NUNCA VIOLE ESTAS POLÍTICAS

### 1. **Dados Pessoais (PII) - SEMPRE PROTEGIDOS**

Tabelas que contêm dados pessoais identificáveis DEVEM ter RLS ativas:

```sql
-- ✅ CORRETO - Apenas o próprio usuário pode ver seus dados
CREATE POLICY "select_own_data"
ON public.table_name
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- ❌ ERRADO - Dados públicos expostos!
CREATE POLICY "select_public"
ON public.table_name
FOR SELECT
TO public
USING (true);
```

### 2. **Dados Financeiros - MÁXIMA PROTEÇÃO**

Tabelas com informações financeiras (saldos, transações, apostas):

```sql
-- Sempre require autenticação + ownership
CREATE POLICY "financial_data_select"
ON public.virtual_wallets
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Nunca permita acesso público ou anônimo
-- Nunca permita leitura cruzada entre usuários
```

### 3. **Sistema de Roles - SECURITY DEFINER**

Use funções `SECURITY DEFINER` para checar roles e evitar recursão:

```sql
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Use em políticas RLS
CREATE POLICY "admin_only"
ON public.sensitive_table
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));
```

### 4. **Checklist de Segurança para NOVAS Tabelas**

Antes de criar qualquer tabela, pergunte:

- [ ] Esta tabela contém dados de usuários?
  - ✅ Sim → RLS obrigatório com `auth.uid() = user_id`
  
- [ ] Esta tabela contém dados financeiros?
  - ✅ Sim → RLS obrigatório + auditoria + logs
  
- [ ] Esta tabela contém emails, telefones ou endereços?
  - ✅ Sim → RLS obrigatório + nunca público
  
- [ ] Esta tabela é apenas administrativa?
  - ✅ Sim → RLS com `has_role(auth.uid(), 'admin')`
  
- [ ] Esta tabela é pública (leagues, matches, countries)?
  - ✅ Sim → Permitir SELECT público, mas INSERT/UPDATE/DELETE apenas admin

### 5. **Padrões de Políticas RLS**

#### A. Dados do Próprio Usuário
```sql
-- SELECT - usuário vê apenas seus dados
CREATE POLICY "select_own"
ON public.user_table
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- INSERT - usuário cria apenas para si mesmo
CREATE POLICY "insert_own"
ON public.user_table
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- UPDATE - usuário atualiza apenas seus dados
CREATE POLICY "update_own"
ON public.user_table
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- DELETE - usuário deleta apenas seus dados
CREATE POLICY "delete_own"
ON public.user_table
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
```

#### B. Dados Públicos (apenas leitura)
```sql
-- Todos podem ler
CREATE POLICY "public_read"
ON public.leagues
FOR SELECT
USING (true);

-- Apenas admins podem modificar
CREATE POLICY "admin_modify"
ON public.leagues
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));
```

#### C. Dados Baseados em Roles
```sql
-- Admins veem tudo
CREATE POLICY "admin_all"
ON public.partnership_keys
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Premium veem dados premium
CREATE POLICY "premium_content"
ON public.predictions
FOR SELECT
TO authenticated
USING (
  is_premium = false OR 
  has_role(auth.uid(), 'premium'::app_role) OR
  has_role(auth.uid(), 'elite'::app_role) OR
  has_role(auth.uid(), 'admin'::app_role)
);
```

### 6. **❌ NUNCA FAÇA ISSO**

```sql
-- ❌ Nunca exponha dados de usuários publicamente
CREATE POLICY "bad_policy"
ON public.profiles
FOR SELECT
TO public  -- PERIGO!
USING (true);

-- ❌ Nunca permita que usuários vejam dados de outros usuários
CREATE POLICY "bad_policy"
ON public.virtual_wallets
FOR SELECT
USING (true);  -- PERIGO!

-- ❌ Nunca use hardcoded user IDs
CREATE POLICY "bad_policy"
ON public.admin_table
FOR ALL
USING (auth.uid() = 'hardcoded-uuid-here');  -- ERRADO!

-- ❌ Nunca crie políticas sem autenticação para dados sensíveis
CREATE POLICY "bad_policy"
ON public.virtual_bets
FOR SELECT
USING (true);  -- PERIGO!
```

### 7. **Auditoria e Monitoramento**

Sempre que possível, adicione campos de auditoria:

```sql
-- Adicione campos padrão
created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
created_by UUID REFERENCES auth.users(id),
updated_by UUID REFERENCES auth.users(id)

-- Trigger para updated_at automático
CREATE TRIGGER update_timestamp
BEFORE UPDATE ON table_name
FOR EACH ROW
EXECUTE FUNCTION handle_updated_at();
```

### 8. **Testes de Segurança**

Antes de qualquer deploy, teste:

```sql
-- Como usuário comum
SET LOCAL role TO authenticated;
SET LOCAL request.jwt.claims.sub TO 'user-uuid-aqui';
SELECT * FROM table_name;  -- Deve retornar apenas dados do usuário

-- Como anônimo
RESET ROLE;
SELECT * FROM table_name;  -- Deve retornar apenas dados públicos ou erro
```

### 9. **Proteção de Senhas**

Configure proteção contra senhas vazadas no Supabase:
- Settings → Authentication → Password Settings
- Ative "Leaked Password Protection"
- Configure requisitos mínimos de senha

### 10. **Revisão Regular**

Execute o security scan mensalmente:
```bash
# Via Lovable
Settings → Security → Run Security Scan

# Revise e corrija todos os problemas encontrados
```

---

## 📋 Template de Nova Tabela Segura

```sql
-- 1. Criar tabela com campos de auditoria
CREATE TABLE public.new_table (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Seus campos aqui
  data TEXT NOT NULL,
  
  -- Auditoria
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 2. Ativar RLS
ALTER TABLE public.new_table ENABLE ROW LEVEL SECURITY;

-- 3. Criar políticas (escolha o padrão apropriado)
CREATE POLICY "select_own_data"
ON public.new_table
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "insert_own_data"
ON public.new_table
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "update_own_data"
ON public.new_table
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "delete_own_data"
ON public.new_table
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- 4. Trigger de updated_at
CREATE TRIGGER update_new_table_timestamp
BEFORE UPDATE ON public.new_table
FOR EACH ROW
EXECUTE FUNCTION handle_updated_at();

-- 5. Criar índices
CREATE INDEX idx_new_table_user_id ON public.new_table(user_id);
CREATE INDEX idx_new_table_created_at ON public.new_table(created_at);
```

---

## 🚨 Em Caso de Violação de Segurança

1. **Identifique o problema** - Use o security scanner
2. **Corrija imediatamente** - Execute migrations de RLS
3. **Audite os dados** - Verifique se houve acesso não autorizado
4. **Documente** - Registre o incidente e a correção
5. **Previna** - Adicione testes automatizados

---

## 📚 Recursos

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [Security Best Practices](https://supabase.com/docs/guides/database/database-linter)
- [Lovable Security Docs](https://docs.lovable.dev/features/security)
