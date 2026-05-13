# TipsterMax — Checklist iOS Nativo (Capacitor → TestFlight → App Store)

## 1. Pré-requisitos
- [ ] Mac com **Xcode 15+** instalado
- [ ] Conta **Apple Developer** ativa ($99/ano) — https://developer.apple.com/programs/
- [ ] Conta **App Store Connect** com app criado (Bundle ID: `app.lovable.8f02a31caa2e46d682b90eb77dc34dbb`)
- [ ] Certificado de Distribuição + Provisioning Profile configurados

## 2. Build local (uma única vez)
```bash
# 1. Exporte o repo do Lovable pro GitHub e clone
git clone <seu-repo>
cd tipstermax

# 2. Dependências
npm install

# 3. Adicionar plataforma iOS
npx cap add ios

# 4. Build web e sync para nativo
npm run build
npx cap sync ios

# 5. Abrir Xcode
npx cap open ios
```

## 3. Configurações no Xcode
- [ ] **Signing & Capabilities** → selecionar Team (sua Apple Dev)
- [ ] **Push Notifications** → ativar (Capability)
- [ ] **Background Modes** → Remote notifications
- [ ] **Sign in with Apple** (se usar — requerido se houver Google Login)
- [ ] **App Tracking Transparency** → adicionar `NSUserTrackingUsageDescription` em Info.plist
- [ ] **Face ID** → adicionar `NSFaceIDUsageDescription`: "Para confirmar sua identidade"
- [ ] **Camera/Photos** (se usar) → respectivos `NSCameraUsageDescription` etc.

## 4. Após cada `git pull` no Mac
```bash
npm install
npm run build
npx cap sync ios
```

## 5. Plugins já configurados no projeto
| Plugin | Capability iOS necessária |
|--------|---------------------------|
| @capacitor/push-notifications | Push Notifications + APNs key no App Store Connect |
| @capacitor/haptics | nenhuma |
| @capacitor/status-bar | nenhuma |
| @capacitor/splash-screen | nenhuma |
| @capacitor/share | nenhuma |
| @capacitor/browser | nenhuma (usa SFSafariViewController) |
| @capacitor/preferences | nenhuma |
| @capacitor/network | nenhuma |
| @capacitor-community/in-app-review | nenhuma (StoreKit) |
| @aparajita/capacitor-biometric-auth | NSFaceIDUsageDescription |

## 6. APNs (Push real iOS)
1. Em App Store Connect → **Keys** → criar **APNs Authentication Key** (.p8)
2. Subir no Firebase Console → Project Settings → Cloud Messaging → Apple app config
3. Já existe `FCM_SERVER_KEY` configurado no backend (envia via FCM HTTP, que entrega APNs)

## 7. Compliance App Store (TipsterMax especificamente)
- [x] **Reader app**: nenhum CTA de assinatura aparece no iOS nativo (`isNative && isIOS`)
- [x] **Account deletion in-app**: botão em Profile → Configurações → Zona de perigo (Guideline 5.1.1(v))
- [x] **No real-money betting**: app só usa moeda virtual (Guideline 5.3)
- [ ] **Privacy Policy URL**: pública e acessível (https://aposta-max-insights.lovable.app/privacy)
- [ ] **Privacy nutrition labels** preenchidos no App Store Connect
- [ ] **Idade mínima**: 17+ (conteúdo esportivo + simulação de apostas)
- [ ] **Categoria primária**: Sports / secundária: Entertainment
- [ ] **Screenshots**: 6.7" (iPhone 15 Pro Max), 6.1" (iPhone 15), 5.5" (iPhone 8 Plus se requerido)
- [ ] **App Preview vídeo** (opcional, recomendado)

## 8. Build pra TestFlight
1. Xcode → Product → Scheme → **Any iOS Device (arm64)**
2. Product → **Archive**
3. Window → Organizer → **Distribute App** → App Store Connect → Upload
4. App Store Connect → TestFlight → adicionar **Internal Testers** (até 100, sem review)
5. Adicionar **External Testers** (até 10k, requer review do Beta — 24h)

## 9. Submissão pra Review
- [ ] Versão de produção em Archive
- [ ] Notas de versão em PT-BR + EN
- [ ] Conta demo (email/senha) pra Apple revisar
- [ ] Build assinado e validado
- [ ] Tempo médio de review: **24-72h**

## 10. Live Updates (opcional, MUITO recomendado)
Permite empurrar mudanças de UI/JS sem passar por review.
Avalie:
- **Capgo OTA** (open source) — https://capgo.app
- **Capacitor Live Updates** (Ionic, pago) — https://ionic.io/products/live-updates

## 11. Pós-submissão
- [ ] Configurar **Sentry** ou similar pra crash reporting
- [ ] Adicionar **Apple Search Ads** (opcional)
- [ ] Acompanhar **App Analytics** no App Store Connect
