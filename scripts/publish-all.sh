#!/usr/bin/env bash
# publish-all.sh
# Sincroniza Web (Lovable) + PWA + App Nativo (Capgo OTA) após cada Publish.
#
# Pré-requisitos (uma vez):
#   1) Clique em "Publish" no Lovable (Web + PWA já são atualizados automaticamente)
#   2) npm i -g @capgo/cli   (ou use npx)
#   3) npx @capgo/cli login <SEU_TOKEN_CAPGO>
#   4) npx @capgo/cli app add app.lovable.8f02a31caa2e46d682b90eb77dc34dbb
#
# Uso:
#   ./scripts/publish-all.sh                # bump automático + build + upload
#   ./scripts/publish-all.sh --no-bump      # mantém APP_VERSION atual
#   ./scripts/publish-all.sh --channel beta # envia para canal "beta"

set -euo pipefail

CHANNEL="production"
BUMP=1

for arg in "$@"; do
  case "$arg" in
    --no-bump) BUMP=0 ;;
    --channel) shift; CHANNEL="${1:-production}" ;;
    --channel=*) CHANNEL="${arg#*=}" ;;
  esac
done

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION_FILE="$ROOT/src/lib/pwaVersion.ts"

if [[ "$BUMP" == "1" ]]; then
  TODAY="$(date +%Y-%m-%d)"
  NEW_VERSION="${TODAY}-stable-$(date +%H%M)"
  echo "▶ Atualizando APP_VERSION → $NEW_VERSION"
  # macOS/BSD sed compatível
  sed -i.bak -E "s/(export const APP_VERSION = \")[^\"]+(\";)/\1${NEW_VERSION}\2/" "$VERSION_FILE"
  rm -f "$VERSION_FILE.bak"
fi

echo "▶ Build de produção"
cd "$ROOT"
npm run build

echo "▶ Upload OTA para Capgo (canal: $CHANNEL)"
npx -y @capgo/cli@latest bundle upload --channel "$CHANNEL"

echo ""
echo "✅ Pronto!"
echo "   • Web/PWA: já atualizados via Lovable Publish"
echo "   • Nativo:  bundle enviado ao canal '$CHANNEL' do Capgo"
echo "   Usuários do app receberão a atualização OTA na próxima abertura."