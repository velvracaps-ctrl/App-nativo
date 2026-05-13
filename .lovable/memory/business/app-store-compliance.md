---
name: app-store-compliance
description: Regras App Store específicas do TipsterMax — reader-app (sem IAP), no real-money, account deletion in-app, idade mínima 17+
type: constraint
---
## App Store Compliance — TipsterMax iOS

### Reader app (Guideline 3.1.3(a))
- **NUNCA** mostrar botão de assinatura no app iOS nativo
- Usuário assina via web (tipstermax.app) e faz login no app
- Substituir CTA por: "Disponível em tipstermax.app"
- Já implementado em UpgradeButton, PlanCard, UpgradeModal via `isNative && isIOS`

### Account Deletion (Guideline 5.1.1(v) — obrigatório desde 2022)
- Botão de excluir conta acessível em até 2 toques de dentro do app
- Implementado: Profile → aba Configurações → Zona de perigo → DeleteAccountDialog
- Edge function `delete-account` apaga TUDO incluindo auth.users

### No Real-Money Betting (Guideline 5.3)
- App é estritamente moeda virtual (R$1.000 inicial)
- Nenhum link/CTA pra casa de apostas real
- Nenhum botão "apostar" sem o disclaimer "simulação"

### Privacy
- Privacy Policy URL obrigatória: https://aposta-max-insights.lovable.app/privacy
- Privacy nutrition labels preenchidos no App Store Connect
- `NSFaceIDUsageDescription` no Info.plist (biometria)

### Idade / categoria
- Idade mínima: 17+ (sports + simulação de apostas)
- Categoria primária: Sports

### Bundle ID
`app.lovable.8f02a31caa2e46d682b90eb77dc34dbb`
