---
name: native-shell-onda4
description: Onda 4 — Sentry crash reporting fail-soft, Sign in with Apple (nativo iOS via @capacitor-community/apple-sign-in + fallback OAuth web), ShareButton usando nativeShare, docs Capgo Live Updates OTA
type: feature
---
## Onda 4 — Polish nativo + observabilidade + Apple

### Sentry
- `src/lib/sentry.ts` — fail-soft, só ativa se `VITE_SENTRY_DSN` definido E não for preview/dev.
- `initSentry()` chamado em `main.tsx` após `initNativeShell()`.
- Helpers: `captureError(err, ctx)`, `setSentryUser({id, email})`.
- Sample rates: traces 10%, replay errors 10%, sessions 0%.
- Tag automática `environment = native-ios | native-android | web`.

### Sign in with Apple
- `src/lib/appleSignIn.ts` — bridge unificada:
  - iOS nativo: `@capacitor-community/apple-sign-in` → `signInWithIdToken`
  - Web/Android: `supabase.auth.signInWithOAuth({provider: 'apple'})`
- Botão exibido em `Auth.tsx` apenas quando `isIOS || isNative` (Apple exige
  Sign in with Apple se houver Google login no iOS — Guideline 4.8).
- Apple Developer config: capability + Services ID + APNs key (ver checklist).

### ShareButton
- Usa `nativeShare()` quando `isNative`, com haptic success no sucesso.
- Fallback Web Share API → clipboard mantido para web/PWA.

### Capgo Live Updates (docs)
- `CAPACITOR_LIVE_UPDATES_CAPGO.md` com setup completo.
- Não instalado por padrão — usuário roda `npm install @capgo/capacitor-updater`
  no Mac quando estiver pronto.

### Onda 5 sugerida
- Integrar `requestAppReview()` após N predições acertadas (>=3).
- Integrar `authenticateBiometric()` para proteger seção Wallet.
- Push web (VAPID) para PWA Android/Desktop (iOS requer Add to Home Screen).