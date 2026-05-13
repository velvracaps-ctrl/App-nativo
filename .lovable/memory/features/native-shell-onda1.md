---
name: native-shell-onda1
description: Onda 1 da camada nativa (Capacitor) — haptics, status bar dinâmica, splash nativa, safe-area utilities e detecção de plataforma centralizada
type: feature
---
## Camada nativa — Onda 1 (concluída)

### Arquivos centrais
- `src/lib/platform.ts` — flags `isNative`, `isIOS`, `isAndroid`, `isPWA`, `isMobile`, `isPreviewSandbox`, `isInstalledApp`. Usar sempre estes em vez de UA-sniffing solto.
- `src/lib/native.ts` — bridge fail-soft para Capacitor: `haptic()`, `setStatusBarStyle()`, `hideNativeSplash()`, `onAppResume()`, `initNativeShell()`. No web vira no-op.
- `src/hooks/useHaptics.tsx` — hook que retorna `(intensity) => void`.

### Plugins instalados
`@capacitor/haptics`, `@capacitor/status-bar`, `@capacitor/splash-screen`, `@capacitor/app`.

### Boot
`main.tsx` chama `initNativeShell()`. Em nativo: status bar dark + splash nativa escondida após 600ms. `SplashScreen.tsx` React só roda em web/PWA.

### Padrões de uso de haptics
- Toque na bottom nav → `tap("selection")`. Paywall → `tap("warning")`.
- PullToRefresh: `tap("medium")` ao cruzar threshold, `tap("success")` ao soltar.
- Palpite acertado/errado → `tap("success")` / `tap("error")`.

### Safe-area utilities (index.css)
`.safe-top/.safe-bottom/.safe-left/.safe-right/.safe-x/.safe-y/.safe-mt/.safe-mb`.

### Próximas ondas
- Onda 2: push end-to-end (tabela push_tokens + FCM/APNs).
- Onda 3: @capacitor/share, biometria, fix manifesto duplicado, update SW sem reload.
