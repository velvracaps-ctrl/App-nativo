# Apple Sign In — Checklist de QA Manual (iOS Nativo)

Sandbox Lovable não roda Capacitor nativo. Tudo abaixo precisa ser executado
no **Mac com Xcode + iPhone físico (recomendado) ou Simulator iOS 16+**, com
a conta Apple Developer ativa e capability **Sign in with Apple** habilitada
no projeto Xcode (ver `CAPACITOR_IOS_CHECKLIST.md` §3).

## Pré-requisitos
- [ ] `npx cap sync ios` rodado após qualquer mudança JS
- [ ] Capability "Sign in with Apple" ativa em Signing & Capabilities
- [ ] Services ID + Key (.p8) configurados no Lovable Cloud → Auth → Apple
  (BYOC) **ou** provider Apple gerenciado habilitado
- [ ] Bundle ID bate com o Services ID configurado
- [ ] Device com iCloud logado (Apple ID ativo)
- [ ] Build instalado via Xcode → Run (⌘R)

## Cenários

### 1. Sucesso (primeiro login)
1. Abrir app → tela `/auth`
2. Tocar **"Continuar com Apple"** (botão só aparece em iOS/native)
3. Sheet nativa do Apple aparece com Face ID / Touch ID
4. Confirmar com biometria
5. **Esperado**: sheet fecha → toast `loginSuccess` → redirect para `/`
6. Verificar em **Cloud → Users**: novo usuário com `provider=apple`,
   `email` preenchido (ou `privaterelay.appleid.com` se usuário escolheu
   "Hide My Email"), `raw_user_meta_data` com `name`

### 2. Sucesso (login subsequente — mesma Apple ID)
1. Sign out → `/auth`
2. Tocar Continuar com Apple
3. **Esperado**: sheet aparece sem pedir nome (só biometria) → mesmo `user.id`
   da sessão anterior, sem criar novo usuário

### 3. Cancel — usuário fecha a sheet
1. Tocar Continuar com Apple
2. Tocar **Cancel** no canto da sheet (ou swipe down)
3. **Esperado**:
   - Nenhum toast de erro vermelho
   - Botão volta ao estado idle (não fica em loading)
   - Console (Safari Web Inspector → Console): vê `error: "cancelled"`
   - Nenhuma sessão criada

### 4. Erro — sem rede
1. Ativar **Airplane Mode**
2. Tocar Continuar com Apple
3. **Esperado**: erro genérico (toast vermelho com mensagem técnica) ou
   sheet falha em abrir. Reabrir com rede deve funcionar normalmente.

### 5. Erro — Services ID inválido / capability ausente
1. Remover capability Sign in with Apple no Xcode → rebuild
2. Tocar Continuar com Apple
3. **Esperado**: sheet **não abre**; erro nativo com mensagem
   `ASAuthorizationErrorUnknown` ou similar; tratado como erro genérico

### 6. Hide My Email
1. Login com Apple ID **novo**
2. Na sheet, escolher **"Hide My Email"**
3. **Esperado**: usuário criado com email `xxx@privaterelay.appleid.com`;
   app funciona normalmente; emails enviados pelo backend chegam via Apple
   relay

### 7. Web fallback (Safari mobile / desktop)
1. Abrir app no Safari (não-nativo) e ir em `/auth`
2. Tocar Continuar com Apple (botão visível porque `isIOS` no Safari mobile)
3. **Esperado**: redirect para `appleid.apple.com` → login Apple → callback
   → sessão criada via `signInWithOAuth({provider:'apple'})`

## Como debugar

### Safari Web Inspector (web view do Capacitor)
1. iPhone → Settings → Safari → Advanced → **Web Inspector ON**
2. Mac → Safari → Develop → [seu device] → TipsterMax
3. Console mostra logs JS, network, etc.

### Console.app (logs nativos iOS)
1. Mac → Console.app → selecionar device
2. Filter: `process:TipsterMax` ou `subsystem:com.apple.AuthenticationServices`
3. Vê erros nativos do StoreKit / ASAuthorization

### Sentry (se `VITE_SENTRY_DSN` configurado em produção)
- Erros não-cancel chamam `captureError` automaticamente (se você adicionar
  no handler — atualmente `Auth.tsx` só faz toast)

## Sugestão de hardening pós-QA
- Adicionar `captureError(err, {scope: 'apple-signin'})` no catch do
  `handleAppleSignIn` em `Auth.tsx` (apenas quando `error !== "cancelled"`)
- Logar `analytics.track('auth.apple.attempt' | '.success' | '.cancelled' | '.error')`
- Validar `nonce` no fluxo nativo (Apple recomenda) — hoje passamos `state`
  randômico mas Supabase `signInWithIdToken` aceita `nonce` opcional
