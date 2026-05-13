// TipsterMax - Football Analytics Platform
import { StrictMode, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "next-themes";
import App from "./App";
import "./index.css";
import "./i18n";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SplashScreen } from "./components/SplashScreen";
import { setupAutoPWAUpdate } from "./lib/pwaUpdater";
import { initNativeShell } from "./lib/native";
import { isNative } from "./lib/platform";
import { initSentry } from "./lib/sentry";

const Root = () => {
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === "undefined") return false;
    // Em app nativo (Capacitor) usamos a splash NATIVA — não a React
    if (isNative) return false;
    return !sessionStorage.getItem("tm_splash_seen");
  });

  useEffect(() => {
    if (!showSplash) return;
    sessionStorage.setItem("tm_splash_seen", "1");
  }, [showSplash]);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <ErrorBoundary>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
        <App />
      </ErrorBoundary>
    </ThemeProvider>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);

// PWA is automatically registered by vite-plugin-pwa.
// Aqui ativamos o fluxo de auto-update + cache-bust de ícones (iOS-friendly).
setupAutoPWAUpdate();

// Inicializa shell nativo (status bar, splash hide, haptics ready)
// No browser/PWA é no-op — seguro chamar sempre.
void initNativeShell();

// Sentry crash reporting (só ativa em produção quando VITE_SENTRY_DSN está setado)
initSentry();
