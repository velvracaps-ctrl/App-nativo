---
name: native-shell-onda3
description: Onda 3 da camada nativa Capacitor — share sheet, in-app browser, preferences, network status, in-app review, biometric auth (Face ID/Touch ID), reader-app compliance e account deletion in-app
type: feature
---
## Camada nativa — Onda 3

### Plugins instalados
`@capacitor/share`, `@capacitor/browser`, `@capacitor/preferences`, `@capacitor/network`, `@capacitor-community/in-app-review`, `@aparajita/capacitor-biometric-auth`.

### API centralizada (src/lib/native.ts)
Tudo fail-soft (no-op no web/preview):
- `nativeShare({title,text,url,dialogTitle})` — sheet nativa, fallback Web Share API → clipboard
- `openInAppBrowser(url, opts?)` — SFSafariViewController/Chrome Custom Tab; web abre nova aba
- `nativeStorage.{get,set,remove}` — Preferences nativo, fallback localStorage
- `getNetworkStatus()` / `onNetworkChange(cb)` — estado de conexão
- `requestAppReview()` — StoreKit rating prompt (iOS) / Play In-App Review (Android)
- `isBiometricAvailable()` / `authenticateBiometric(reason)` — Face ID/Touch ID/Android Biometric

### Hooks
- `useNetworkStatus()` — retorna `{ connected, connectionType }` reativo
- `usePushNotifications()` — já existente (Onda 2)

### Componentes UI nativos
- `OfflineBanner` — banner topo, slide+blur, exibido quando `!connected`
- `DeleteAccountDialog` — exclusão de conta in-app (App Store Guideline 5.1.1(v))

### Reader-app iOS (App Store compliance)
Quando `isNative && isIOS`, todos os CTAs de assinatura mostram toast "Disponível em tipstermax.app" em vez de chamar Stripe. Implementado em:
- `UpgradeButton`
- `PlanCard`
- `UpgradeModal`

### Edge function
- `delete-account` — JWT do usuário → apaga push_tokens, user_roles, profiles + `auth.admin.deleteUser` + log opcional em `audit_log`.

### Próximas (Onda 4 sugerida)
- Live Updates (Capgo OTA) — empurrar JS sem passar review
- Sentry crash reporting
- Capacitor sign-in-with-apple (obrigatório se houver Google Login)
