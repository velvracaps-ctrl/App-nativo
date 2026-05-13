# ⚙️ CONFIGURAÇÃO FINAL DO SISTEMA

## 🔴 AÇÕES CRÍTICAS ANTES DE LANÇAR

### 1. LOVABLE AI - ADICIONAR CRÉDITOS
**URGENTE:** Sistema não funciona sem créditos

```
1. Vá em: Settings → Workspace → Usage
2. Clique em "Add Credits"
3. Adicione créditos (mínimo R$ 50 para MVP)
4. Verifique se LOVABLE_API_KEY está configurada (já deve estar)
```

### 2. STRIPE - VERIFICAR CONFIGURAÇÃO
```
1. Acesse Stripe Dashboard
2. Ative o Customer Portal:
   - Settings → Billing → Customer portal
   - Configure as opções de gerenciamento
3. Verifique as chaves:
   - STRIPE_SECRET_KEY está configurada? ✅ (via secrets)
4. Products e Prices criados:
   - Premium: prod_TA4QSC6JElN9LW (R$ 39,90/mês)
   - Elite: prod_TA4QuaXCJx3oGC (R$ 199,90/mês)
```

### 3. API-FOOTBALL - VERIFICAR QUOTA
```
1. Acesse: https://dashboard.api-football.com
2. Verifique seu plano e requests disponíveis
3. API_FOOTBALL_KEY está configurada? ✅ (via secrets)
4. Monitor de uso:
   - Free tier: 100 requests/dia
   - Se precisar mais, fazer upgrade
```

### 4. SUPABASE - RLS POLICIES
**CRÍTICO:** Verificar que todas as tabelas têm RLS ativado

```sql
-- Verificar quais tabelas NÃO têm RLS
SELECT schemaname, tablename 
FROM pg_tables 
WHERE schemaname = 'public'
AND tablename NOT IN (
  SELECT tablename 
  FROM pg_tables t
  JOIN pg_class c ON c.relname = t.tablename
  WHERE c.relrowsecurity = true
);
```

**Tabelas que DEVEM ter RLS:**
- ✅ profiles
- ✅ user_roles
- ✅ user_badges
- ✅ user_onboarding
- ✅ virtual_wallets
- ✅ virtual_bets
- ✅ favorites
- ✅ notification_preferences
- ✅ user_notifications
- ✅ partnership_keys
- ✅ referral_codes
- ✅ referral_uses

**Tabelas públicas (SEM RLS mas OK):**
- ✅ matches (público)
- ✅ predictions (RLS para premium)
- ✅ badges (público)
- ✅ countries (público)
- ✅ leagues (público)

---

## 📧 AUTENTICAÇÃO - CONFIGURAR EMAIL

### Supabase Auth Settings
```
1. Acesse: Supabase → Authentication → Providers
2. Configure Email:
   - Enable email sign-ups: ✅
   - Auto-confirm email: ✅ (para testes)
   - Enable email confirmations: ❌ (para testes)
   
3. Email Templates:
   - Confirm signup: Personalizar (opcional)
   - Reset password: Personalizar (opcional)

4. URL Configuration:
   - Site URL: https://seu-dominio.lovable.app
   - Redirect URLs: 
     - https://seu-dominio.lovable.app
     - https://seu-dominio.lovable.app/auth
```

---

## 🔐 SECURITY CHECKLIST

### Variáveis de Ambiente
- [ ] VITE_SUPABASE_URL ✅ (auto)
- [ ] VITE_SUPABASE_PUBLISHABLE_KEY ✅ (auto)
- [ ] SUPABASE_SERVICE_ROLE_KEY ✅ (secret)
- [ ] LOVABLE_API_KEY ✅ (secret)
- [ ] STRIPE_SECRET_KEY ✅ (secret)
- [ ] API_FOOTBALL_KEY ✅ (secret)

### Database Functions Security
```sql
-- Verificar que funções críticas têm SECURITY DEFINER
SELECT p.proname, p.prosecdef 
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname IN (
  'has_role',
  'apply_partnership_key',
  'generate_partnership_key',
  'handle_new_user',
  'handle_new_user_role',
  'handle_new_user_wallet',
  'update_user_role_from_stripe'
);
```

Todos devem ter `prosecdef = true` ✅

---

## 🚀 EDGE FUNCTIONS - CONFIGURAÇÃO

### Verificar config.toml
```toml
[functions.fetch-matches]
verify_jwt = false  # Admin pode chamar sem auth

[functions.orchestrator]
verify_jwt = false  # Admin pode chamar sem auth

[functions.check-subscription]
verify_jwt = true   # Requer autenticação

[functions.create-checkout]
verify_jwt = true   # Requer autenticação

[functions.customer-portal]
verify_jwt = true   # Requer autenticação

[functions.generate-predictions]
verify_jwt = false  # Pode ser chamado por cron

[functions.auto-analyze-matches]
verify_jwt = false  # Pode ser chamado por cron
```

### Testar Edge Functions
```bash
# fetch-matches
curl -X POST https://[PROJECT_REF].supabase.co/functions/v1/fetch-matches

# check-subscription (precisa de auth)
curl -X POST https://[PROJECT_REF].supabase.co/functions/v1/check-subscription \
  -H "Authorization: Bearer [USER_TOKEN]"
```

---

## 🎨 PERSONALIZAÇÃO (Opcional)

### 1. Logo e Favicon
- [ ] Upload logo em public/
- [ ] Update favicon.ico
- [ ] Update manifest.json

### 2. Cores do tema (index.css)
```css
:root {
  --primary: ... ; /* Ajustar cor primária */
  --secondary: ... ; /* Ajustar cor secundária */
}
```

### 3. Textos e tradução
- [ ] Revisar src/i18n/locales/pt.json
- [ ] Adicionar textos personalizados

---

## 📊 ANALYTICS - CONFIGURAR

### Google Analytics (Recomendado)
```html
<!-- Em index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Eventos para rastrear
- Cadastro de usuário
- Login
- Visualização de partida
- Clique em predição
- Assinatura de plano
- Uso de chave de parceria
- Apostas virtuais

---

## 🔄 CRON JOBS (Opcional)

### pg_cron - Automatizar tarefas

```sql
-- Buscar partidas a cada 5 minutos
SELECT cron.schedule(
  'fetch-matches-every-5min',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://[PROJECT_REF].supabase.co/functions/v1/orchestrator',
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  $$
);

-- Limpar notificações antigas (1x por dia)
SELECT cron.schedule(
  'cleanup-old-notifications',
  '0 2 * * *',  -- 2AM
  $$
  DELETE FROM user_notifications 
  WHERE created_at < NOW() - INTERVAL '30 days';
  $$
);
```

---

## ✅ CHECKLIST DE LANÇAMENTO

### Pré-Lançamento
- [ ] Lovable AI créditos adicionados
- [ ] Stripe Customer Portal ativado
- [ ] API-Football quota verificada
- [ ] RLS policies todas ativas
- [ ] Edge functions testadas
- [ ] Email auth configurado
- [ ] Domínio personalizado configurado (opcional)

### Durante Lançamento
- [ ] Analytics configurado
- [ ] Monitorar logs de erro
- [ ] Verificar performance
- [ ] Testar com usuários reais
- [ ] Suporte preparado

### Pós-Lançamento
- [ ] Monitorar taxa de conversão
- [ ] Coletar feedback
- [ ] Ajustar baseado em dados
- [ ] Planejar próximas features

---

## 📞 SUPORTE TÉCNICO

### Lovable Support
- Discord: https://discord.gg/lovable
- Docs: https://docs.lovable.dev

### Supabase Support
- Discord: https://discord.supabase.com
- Docs: https://supabase.com/docs

### Stripe Support
- Dashboard: https://dashboard.stripe.com
- Docs: https://stripe.com/docs

---

**Última atualização:** 14/10/2025  
**Versão:** 1.0  
**Status:** ✅ PRONTO PARA LANÇAMENTO (após adicionar créditos AI)
