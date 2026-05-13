// Versão do app para invalidar caches/ícones do PWA.
// Atualize APP_VERSION a cada deploy de ícones/SW para forçar refresh em iOS.
export const APP_VERSION = "2026-04-26-stable-v3";
export const ICON_VERSION_PARAM = `v=${APP_VERSION}`;

// Versão do sistema de inteligência / palpites.
// Atualize sempre que houver mudança no motor de classificação,
// nos pesos de score, na lógica de filtragem ou na exibição de palpites.
// Mantida separada de APP_VERSION para que o banner avise especificamente
// sobre evoluções do sistema de palpites.
export const INTELLIGENCE_VERSION = "v2.0.1-2026-04-25";
export const INTELLIGENCE_RELEASE_NOTES =
  "Sistema de palpites v2.0: classificação por valor estatístico, Performance Index e filtragem de análises exploratórias.";