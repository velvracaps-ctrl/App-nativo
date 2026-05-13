import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isNative } from "@/lib/platform";
import { haptic } from "@/lib/native";
import { getBackFallback } from "@/lib/backFallback";

// Mesmas rotas raiz consideradas pelo PageTransition
const ROOT_ROUTES = new Set([
  "/",
  "/index",
  "/news",
  "/dashboard",
  "/community",
  "/profile",
  "/copa-2026",
  "/auth",
  "/forgot-password",
  "/reset-password",
]);

/**
 * Intercepta o botão Voltar nativo (hardware Android / gesto de sistema)
 * e aplica a mesma lógica do swipe-back: navigate(-1) com haptic leve em
 * telas internas. Em rotas raiz, deixa o app minimizar (comportamento padrão).
 */
export const useNativeBackButton = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isNative) return;
    let remove: (() => void) | null = null;
    let cancelled = false;

    (async () => {
      try {
        const { App } = await import("@capacitor/app");
        const sub = await App.addListener("backButton", ({ canGoBack }) => {
          const isRoot = ROOT_ROUTES.has(location.pathname);
          if (isRoot) {
            // Em rotas raiz: minimiza app (comportamento Android padrão)
            App.minimizeApp().catch(() => {
              App.exitApp().catch(() => {});
            });
            return;
          }
          haptic("light");
          if (canGoBack) {
            navigate(-1);
          } else {
            // Sem histórico (deep link / push) → fallback contextual
            navigate(getBackFallback(location.pathname));
          }
        });
        if (cancelled) {
          sub.remove();
        } else {
          remove = () => sub.remove();
        }
      } catch {
        /* noop */
      }
    })();

    return () => {
      cancelled = true;
      if (remove) remove();
    };
  }, [location.pathname, navigate]);
};