# TipsterMax — Live Updates (Capgo OTA)

Capgo permite empurrar mudanças de JS/CSS/HTML sem passar por App Store
Review. Apenas mudanças nativas (plugins novos, capabilities) ainda exigem
novo build + submissão.

## 1. Instalar (no Mac, depois do `npx cap add ios`)
```bash
npm install @capgo/capacitor-updater
npx cap sync ios
```

## 2. Configurar conta
1. Criar conta em https://capgo.app (free tier: 1.000 MAU)
2. `npx @capgo/cli init` → cola API key gerada no dashboard
3. Confirma `appId` = `app.lovable.8f02a31caa2e46d682b90eb77dc34dbb`

## 3. Bootstrap no app
Adicionar em `src/main.tsx` (antes de `initSentry()`):
```ts
import { CapacitorUpdater } from "@capgo/capacitor-updater";
import { isNative } from "./lib/platform";
if (isNative) {
  CapacitorUpdater.notifyAppReady();
}
```

## 4. Publicar update
```bash
npm run build
npx @capgo/cli upload --channel production
```
Usuários recebem o bundle no próximo cold start (~10 segundos).

## 5. Canais
- `production` — todos os usuários
- `beta` — testers internos (TestFlight)
- `staging` — só você

Configurar canal default por device com `setChannel({ channel: "beta" })`.

## 6. Rollback
Capgo dashboard → Versions → "Rollback" — reverte instantaneamente sem
republish.

## 7. O que NÃO pode via Capgo
- Adicionar/remover plugins Capacitor (precisa novo build)
- Mudar capabilities (Push, Face ID, Sign in with Apple)
- Mudar Info.plist, ícones, splash, bundle ID
- Mudar versão nativa (CFBundleShortVersionString)

Para essas mudanças → build novo + TestFlight + Review (24-72h).

## 8. Compliance Apple (importante)
Apple permite OTA de **JS/HTML/CSS** desde 2017 (Guideline 3.3.2). NÃO é
permitido OTA de:
- Código nativo compilado
- Mudanças que alterem o "core purpose" do app
- Bypass do StoreKit (já garantido pelo nosso reader-app pattern)