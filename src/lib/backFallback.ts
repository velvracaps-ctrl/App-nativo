/**
 * Mapeia rotas internas para um destino de fallback contextual quando
 * não há histórico de navegação (deep link, primeiro carregamento, push).
 *
 * Usado pelo NativeBackButton, swipe-back e hardware back (Android).
 */

type Matcher = {
  test: (pathname: string) => boolean;
  fallback: string;
};

const matchers: Matcher[] = [
  // Detalhes do jogo → Home (lista de jogos)
  { test: (p) => p.startsWith("/match/"), fallback: "/" },

  // Perfil público de outro usuário → Comunidade
  { test: (p) => p.startsWith("/user/") || p.startsWith("/profile/"), fallback: "/community" },

  // Conversas → Comunidade
  { test: (p) => p === "/messages" || p.startsWith("/messages/"), fallback: "/community" },

  // Sucesso de checkout → Planos
  { test: (p) => p === "/success", fallback: "/plans" },

  // Telas administrativas → Admin dashboard
  { test: (p) => p === "/admin-profile" || p === "/debug-admin", fallback: "/admin" },
  { test: (p) => p === "/partnership-keys", fallback: "/admin" },

  // Ferramentas premium → Marketplace
  { test: (p) => p === "/simulator" || p === "/advanced-analytics", fallback: "/premium-bets" },

  // Ferramenta premium individual → grade de ferramentas
  { test: (p) => p.startsWith("/premium-bets/tool/"), fallback: "/premium-bets" },

  // Stats e Dashboard analytics → Profile
  { test: (p) => p === "/stats", fallback: "/profile" },

  // Auth helpers → Login
  { test: (p) => p === "/reset-password", fallback: "/auth" },

  // Copa interna → preview / hub
  { test: (p) => p === "/copa-2026", fallback: "/" },
  { test: (p) => p === "/copa-2026-preview", fallback: "/" },

  // Páginas legais e utilitárias → Profile
  { test: (p) => p === "/privacy" || p === "/terms" || p === "/install" || p === "/icon-preview", fallback: "/profile" },

  // Logo generator → Admin
  { test: (p) => p === "/logo-generator", fallback: "/admin" },

  // News interno → Home
  { test: (p) => p.startsWith("/news/"), fallback: "/news" },

  // Plans / Audio → Home
  { test: (p) => p === "/plans" || p === "/audio" || p === "/premium-bets" || p === "/marketplace", fallback: "/" },
];

export const getBackFallback = (pathname: string, defaultFallback: string = "/"): string => {
  for (const m of matchers) {
    if (m.test(pathname)) return m.fallback;
  }
  return defaultFallback;
};