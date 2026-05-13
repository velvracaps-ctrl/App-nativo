import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { setStatusBarStyle } from "@/lib/native";
import { isNative } from "@/lib/platform";

/**
 * Mapeamento rota → cor da status bar.
 * - "dark" = ícones brancos (fundo escuro).
 * - "light" = ícones pretos (fundo claro).
 *
 * Aceita prefixos (ex.: "/match/" cobre "/match/123").
 */
interface RouteStyle {
  style: "dark" | "light";
  color: string;
}

const DEFAULT: RouteStyle = { style: "dark", color: "#0F172A" };

// Rotas exatas com tema diferente do default
const EXACT_ROUTES: Record<string, RouteStyle> = {
  "/": { style: "dark", color: "#0E1117" },
  "/dashboard": { style: "dark", color: "#0E1117" },
  "/messages": { style: "dark", color: "#0E1117" },
  "/news": { style: "dark", color: "#0E1117" },
  "/profile": { style: "dark", color: "#0E1117" },
};

// Prefixos (ordem importa: mais específico primeiro)
const PREFIX_ROUTES: Array<[string, RouteStyle]> = [
  ["/match/", { style: "dark", color: "#0E1117" }],
  ["/messages/", { style: "dark", color: "#0E1117" }],
  ["/world-cup", { style: "dark", color: "#0B1220" }],
  ["/premium", { style: "dark", color: "#0E1117" }],
];

const resolveStyle = (pathname: string): RouteStyle => {
  if (EXACT_ROUTES[pathname]) return EXACT_ROUTES[pathname];
  for (const [prefix, style] of PREFIX_ROUTES) {
    if (pathname.startsWith(prefix)) return style;
  }
  return DEFAULT;
};

/**
 * Atualiza a status bar do dispositivo nativo conforme a rota atual.
 */
export const useRouteStatusBar = () => {
  const location = useLocation();

  useEffect(() => {
    if (!isNative) return;
    const { style, color } = resolveStyle(location.pathname);
    setStatusBarStyle(style, color);
  }, [location.pathname]);
};