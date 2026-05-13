import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { PageTransition } from "./components/PageTransition";
import { HelmetProvider } from "react-helmet-async";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { SubscriptionProvider, useSubscription } from "./contexts/SubscriptionContext";
import { WorldCupModeProvider, useWorldCupMode } from "./contexts/WorldCupModeContext";
import { MascotProvider } from "./contexts/MascotContext";
import { UpgradeTriggersProvider } from "./hooks/useUpgradeTriggers";
import { BottomNavigation } from "./components/BottomNavigation";
import { LiquidGlassDebug } from "./components/debug/LiquidGlassDebug";
import { WorldCupBottomNavigation } from "./components/WorldCupBottomNavigation";
import { WorldCupModeSwitcher } from "./components/worldcup/WorldCupModeSwitcher";
import { WorldCupModeRedirect } from "./components/WorldCupModeRedirect";
import { FaviconUpdater } from "./components/FaviconUpdater";
// PWAUpdatePrompt removido — causava loop infinito de reload por conflito
// com o listener `controllerchange` em src/lib/pwaUpdater.ts.
import { useRealtimeMatches } from "./hooks/useRealtimeMatches";
import { lazy, Suspense, useEffect, useState } from "react";
import { isNative } from "./lib/platform";
import { DesktopTopNav } from "./components/layout/DesktopTopNav";
import { WorldCupDesktopTopNav } from "./components/worldcup/WorldCupDesktopTopNav";
import { cn } from "@/lib/utils";

// Tudo de Capacitor (push, back button, status bar, biometria, OTA) só
// é baixado no bundle quando o app roda dentro do shell nativo.
const NativeBridges = isNative
  ? lazy(() => import("./components/native/NativeBridges"))
  : null;

// Lazy load componentes pesados que não são críticos para o primeiro render
const CookieConsent = lazy(() => import("./components/CookieConsent").then(m => ({ default: m.CookieConsent })));
const GamifiedOnboarding = lazy(() => import("./components/GamifiedOnboarding").then(m => ({ default: m.GamifiedOnboarding })));
const SmartNotifications = lazy(() => import("./components/SmartNotifications").then(m => ({ default: m.SmartNotifications })));
const AIAssistant = lazy(() => import("./components/AIAssistant").then(m => ({ default: m.AIAssistant })));
const PremiumValueFeedback = lazy(() => import("./components/PremiumValueFeedback").then(m => ({ default: m.PremiumValueFeedback })));
const IntelligenceUpdateBanner = lazy(() => import("./components/IntelligenceUpdateBanner").then(m => ({ default: m.IntelligenceUpdateBanner })));
import { OfflineBanner } from "./components/OfflineBanner";

// Wrapper para mostrar AIAssistant apenas para usuários ELITE ou Admin
const EliteAIAssistant = () => {
  const { user } = useAuth();
  const { subscriptionStatus, isAdmin, loading } = useSubscription();
  
  // Apenas Elite e Admin têm acesso ao Chat com IA
  const isElite = subscriptionStatus.tier?.name?.toLowerCase() === 'elite';
  
  // Não bloquear enquanto carrega para admin (evitar flash)
  if (loading) return null;
  if (!user || (!isAdmin && !isElite)) return null;
  
  return (
    <Suspense fallback={null}>
      <AIAssistant />
    </Suspense>
  );
};

// Componentes lazy loaded após 800ms do mount (era 2000ms)
const DeferredComponents = () => {
  const [showDeferred, setShowDeferred] = useState(false);
  
  useEffect(() => {
    // Usar requestIdleCallback para carregar quando o browser estiver livre
    const loadDeferred = () => setShowDeferred(true);
    
    if ('requestIdleCallback' in window) {
      const id = (window as any).requestIdleCallback(loadDeferred, { timeout: 800 });
      return () => (window as any).cancelIdleCallback(id);
    } else {
      const timer = setTimeout(loadDeferred, 800);
      return () => clearTimeout(timer);
    }
  }, []);
  
  if (!showDeferred) return null;
  
  return (
    <Suspense fallback={null}>
      <GamifiedOnboarding />
      <SmartNotifications />
      <PremiumValueFeedback />
      <CookieConsent />
    </Suspense>
  );
};

import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ErrorBoundary } from "./components/ErrorBoundary";
import Index from "./pages/Index";
import MatchDetail from "./pages/MatchDetail";
import Plans from "./pages/Plans";
import AudioExclusive from "./pages/AudioExclusive";
import Profile from "./pages/Profile";
import AdminProfile from "./pages/AdminProfile";
import AdminDashboard from "./pages/AdminDashboard";
import DebugAdmin from "./pages/DebugAdmin";
import Simulator from "./pages/Simulator";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Success from "./pages/Success";
import NotFound from "./pages/NotFound";
import PartnershipKeys from "./pages/PartnershipKeys";
import StatsPage from "./pages/StatsPage";
import PrivacyPage from "./pages/Privacy";
import TermsPage from "./pages/Terms";
import Community from "./pages/Community";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import LogoGeneratorPage from "./pages/LogoGenerator";
import PublicProfile from "./pages/PublicProfile";
import News from "./pages/News";
import PremiumBets from "./pages/PremiumBets";
import PremiumTool from "./pages/PremiumTool";
import Install from "./pages/Install";
import IconPreview from "./pages/IconPreview";
import Waitlist from "./pages/Waitlist";
import Messages from "./pages/Messages";
import WorldCupPreview from "./pages/WorldCupPreview";
import WorldCup2026 from "./pages/WorldCup2026";
import WCJogosPage from "./pages/worldcup/WCJogosPage";
import WCGruposPage from "./pages/worldcup/WCGruposPage";
import WCMataMataPage from "./pages/worldcup/WCMataMataPage";
import WCRankingPage from "./pages/worldcup/WCRankingPage";
import WCBadgesPage from "./pages/worldcup/WCBadgesPage";
import WCPerfilPage from "./pages/worldcup/WCPerfilPage";
import WCBolaoHubPage from "./pages/worldcup/WCBolaoHubPage";
import WCLabPage from "./pages/worldcup/WCLabPage";
import WCBolaoCapsulaPage from "./pages/worldcup/WCBolaoCapsulaPage";
import WCBolaoCardsPage from "./pages/worldcup/WCBolaoCardsPage";
import WCBolaoProfetaPage from "./pages/worldcup/WCBolaoProfetaPage";
import WCBolaoPulsePage from "./pages/worldcup/WCBolaoPulsePage";
import WCBolaoChainPage from "./pages/worldcup/WCBolaoChainPage";
import WCBolaoMeetupsPage from "./pages/worldcup/WCBolaoMeetupsPage";
import WCViajantePage from "./pages/worldcup/WCViajantePage";
import WCPaisPage from "./pages/worldcup/viajante/WCPaisPage";
import WCOfflinePage from "./pages/worldcup/viajante/WCOfflinePage";
import WCChecklistPage from "./pages/worldcup/viajante/WCChecklistPage";
import WCIngressosPage from "./pages/worldcup/viajante/WCIngressosPage";
import WCBilheteDigitalPage from "./pages/worldcup/viajante/WCBilheteDigitalPage";
import WCBolsaPage from "./pages/worldcup/viajante/WCBolsaPage";
import WCDocumentosPage from "./pages/worldcup/viajante/WCDocumentosPage";
import WCVisaPage from "./pages/worldcup/viajante/WCVisaPage";
import WCSosPage from "./pages/worldcup/viajante/WCSosPage";
import WCFanMapPage from "./pages/worldcup/viajante/WCFanMapPage";
import WCDividirContaPage from "./pages/worldcup/viajante/WCDividirContaPage";
import WCMenuPage from "./pages/worldcup/viajante/WCMenuPage";
import WCAlergiasPage from "./pages/worldcup/viajante/WCAlergiasPage";
import WCGorjetaPage from "./pages/worldcup/viajante/WCGorjetaPage";
import WCMoedaPage from "./pages/worldcup/viajante/WCMoedaPage";
import WCTransporteStatusPage from "./pages/worldcup/viajante/WCTransporteStatusPage";
import WCTriboPage from "./pages/worldcup/viajante/WCTriboPage";
import WCEstadioPage from "./pages/worldcup/viajante/WCEstadioPage";
import WCMeuTimePage from "./pages/worldcup/viajante/WCMeuTimePage";
import WCTimezonePage from "./pages/worldcup/viajante/WCTimezonePage";
import WCCidadesPage from "./pages/worldcup/viajante/WCCidadesPage";
import WCFrasesPage from "./pages/worldcup/viajante/WCFrasesPage";
import WCIconsShowcasePage from "./pages/worldcup/WCIconsShowcasePage";
import WCLiveCenterPage from "./pages/worldcup/WCLiveCenterPage";
import WCAIRadarPage from "./pages/worldcup/WCAIRadarPage";
import WCSimulatorPage from "./pages/worldcup/WCSimulatorPage";
import WCWorldFeedPage from "./pages/worldcup/WCWorldFeedPage";
import WCCountriesPage from "./pages/worldcup/WCCountriesPage";
import WCCountryDetailPage from "./pages/worldcup/WCCountryDetailPage";
import AdvancedAnalytics from "./pages/AdvancedAnalytics";
import NativeKit from "./pages/NativeKit";
import Insight from "./pages/Insight";
// QueryClient otimizado - carregamento inicial RÁPIDO
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20000, // 20 segundos - dados frescos por mais tempo
      gcTime: 5 * 60 * 1000, // 5 minutos no cache
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      // 'always' causava avalanche de requests em cada navegação,
      // saturando a UI e o realtime. Voltamos ao padrão (respeita staleTime).
      refetchOnMount: true,
      retry: 1,
      retryDelay: 3000, // 3 segundos entre retries
      networkMode: 'online',
      structuralSharing: true,
    },
    mutations: {
      retry: 1,
      retryDelay: 2000,
    },
  },
});

const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/auth" element={<PageTransition><Auth /></PageTransition>} />
        <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />
        <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />
        <Route path="/privacy" element={<PageTransition><PrivacyPage /></PageTransition>} />
        <Route path="/terms" element={<PageTransition><TermsPage /></PageTransition>} />
        <Route path="/install" element={<PageTransition><Install /></PageTransition>} />
        <Route path="/icon-preview" element={<PageTransition><IconPreview /></PageTransition>} />
        <Route path="/waitlist" element={<PageTransition><Waitlist /></PageTransition>} />
        <Route path="/" element={<ProtectedRoute><PageTransition><Index /></PageTransition></ProtectedRoute>} />
        <Route path="/index" element={<ProtectedRoute><PageTransition><Index /></PageTransition></ProtectedRoute>} />
        <Route path="/news" element={<ProtectedRoute><PageTransition><News /></PageTransition></ProtectedRoute>} />
        <Route path="/match/:id" element={<ProtectedRoute><PageTransition><MatchDetail /></PageTransition></ProtectedRoute>} />
        <Route path="/plans" element={<ProtectedRoute><PageTransition><Plans /></PageTransition></ProtectedRoute>} />
        <Route path="/audio" element={<ProtectedRoute><PageTransition><AudioExclusive /></PageTransition></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><PageTransition><Profile /></PageTransition></ProtectedRoute>} />
        <Route path="/user/profile" element={<ProtectedRoute><PageTransition><Profile /></PageTransition></ProtectedRoute>} />
        <Route path="/insights/:slug" element={<ProtectedRoute><PageTransition><Insight /></PageTransition></ProtectedRoute>} />
        <Route path="/admin-profile" element={<ProtectedRoute><PageTransition><AdminProfile /></PageTransition></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/stats" element={<ProtectedRoute><PageTransition><StatsPage /></PageTransition></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><PageTransition><AdminDashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/debug-admin" element={<ProtectedRoute><PageTransition><DebugAdmin /></PageTransition></ProtectedRoute>} />
        <Route path="/partnership-keys" element={<ProtectedRoute><PageTransition><PartnershipKeys /></PageTransition></ProtectedRoute>} />
        <Route path="/simulator" element={<ProtectedRoute><PageTransition><Simulator /></PageTransition></ProtectedRoute>} />
        <Route path="/community" element={<ProtectedRoute><PageTransition><Community /></PageTransition></ProtectedRoute>} />
        <Route path="/user/:userId" element={<ProtectedRoute><PageTransition><PublicProfile /></PageTransition></ProtectedRoute>} />
        <Route path="/profile/:userId" element={<ProtectedRoute><PageTransition><PublicProfile /></PageTransition></ProtectedRoute>} />
        <Route path="/logo-generator" element={<ProtectedRoute><PageTransition><LogoGeneratorPage /></PageTransition></ProtectedRoute>} />
        <Route path="/premium-bets" element={<ProtectedRoute><PageTransition><PremiumBets /></PageTransition></ProtectedRoute>} />
        <Route path="/premium-bets/tool/:toolId" element={<ProtectedRoute><PageTransition><PremiumTool /></PageTransition></ProtectedRoute>} />
        <Route path="/marketplace" element={<ProtectedRoute><PageTransition><PremiumBets /></PageTransition></ProtectedRoute>} />
        <Route path="/success" element={<ProtectedRoute><PageTransition><Success /></PageTransition></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute><PageTransition><Messages /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026-preview" element={<ProtectedRoute><PageTransition><WorldCupPreview /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026" element={<ProtectedRoute><PageTransition><WorldCup2026 /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/jogos" element={<ProtectedRoute><PageTransition><WCJogosPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/grupos" element={<ProtectedRoute><PageTransition><WCGruposPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/mata-mata" element={<ProtectedRoute><PageTransition><WCMataMataPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/ranking" element={<ProtectedRoute><PageTransition><WCRankingPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/badges" element={<ProtectedRoute><PageTransition><WCBadgesPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/perfil-previsoes" element={<ProtectedRoute><PageTransition><WCPerfilPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/bolao" element={<ProtectedRoute><PageTransition><WCBolaoHubPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/lab" element={<ProtectedRoute><PageTransition><WCLabPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/bolao/capsula" element={<ProtectedRoute><PageTransition><WCBolaoCapsulaPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/bolao/cards" element={<ProtectedRoute><PageTransition><WCBolaoCardsPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/bolao/profeta" element={<ProtectedRoute><PageTransition><WCBolaoProfetaPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/bolao/pulse" element={<ProtectedRoute><PageTransition><WCBolaoPulsePage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/bolao/chain" element={<ProtectedRoute><PageTransition><WCBolaoChainPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/bolao/meetups" element={<ProtectedRoute><PageTransition><WCBolaoMeetupsPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante" element={<ProtectedRoute><PageTransition><WCViajantePage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/pais" element={<ProtectedRoute><PageTransition><WCPaisPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/offline" element={<ProtectedRoute><PageTransition><WCOfflinePage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/checklist" element={<ProtectedRoute><PageTransition><WCChecklistPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/ingressos" element={<ProtectedRoute><PageTransition><WCIngressosPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/bilhete-digital" element={<ProtectedRoute><PageTransition><WCBilheteDigitalPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/bolsa" element={<ProtectedRoute><PageTransition><WCBolsaPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/documentos" element={<ProtectedRoute><PageTransition><WCDocumentosPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/visa" element={<ProtectedRoute><PageTransition><WCVisaPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/sos" element={<ProtectedRoute><PageTransition><WCSosPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/fan-map" element={<ProtectedRoute><PageTransition><WCFanMapPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/dividir-conta" element={<ProtectedRoute><PageTransition><WCDividirContaPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/menu" element={<ProtectedRoute><PageTransition><WCMenuPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/alergias" element={<ProtectedRoute><PageTransition><WCAlergiasPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/gorjeta" element={<ProtectedRoute><PageTransition><WCGorjetaPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/moeda" element={<ProtectedRoute><PageTransition><WCMoedaPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/transporte-status" element={<ProtectedRoute><PageTransition><WCTransporteStatusPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/tribo" element={<ProtectedRoute><PageTransition><WCTriboPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/estadio" element={<ProtectedRoute><PageTransition><WCEstadioPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/meu-time" element={<ProtectedRoute><PageTransition><WCMeuTimePage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/timezone" element={<ProtectedRoute><PageTransition><WCTimezonePage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/cidades" element={<ProtectedRoute><PageTransition><WCCidadesPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/viajante/frases" element={<ProtectedRoute><PageTransition><WCFrasesPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/icones" element={<ProtectedRoute><PageTransition><WCIconsShowcasePage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/live" element={<ProtectedRoute><PageTransition><WCLiveCenterPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/radar" element={<ProtectedRoute><PageTransition><WCAIRadarPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/simulator" element={<ProtectedRoute><PageTransition><WCSimulatorPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/feed" element={<ProtectedRoute><PageTransition><WCWorldFeedPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/selecoes" element={<ProtectedRoute><PageTransition><WCCountriesPage /></PageTransition></ProtectedRoute>} />
        <Route path="/copa-2026/selecoes/:code" element={<ProtectedRoute><PageTransition><WCCountryDetailPage /></PageTransition></ProtectedRoute>} />
        <Route path="/advanced-analytics" element={<ProtectedRoute><PageTransition><AdvancedAnalytics /></PageTransition></ProtectedRoute>} />
        <Route path="/native-kit" element={<PageTransition><NativeKit /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

// Wrapper component for navigation that switches based on mode
const NavigationSwitcher = () => {
  const { isWorldCupMode } = useWorldCupMode();
  
  return isWorldCupMode ? (
    <>
      <WorldCupModeSwitcher />
      <WorldCupBottomNavigation />
    </>
  ) : (
    <BottomNavigation />
  );
};

// Top nav: swap normal por Copa quando o Modo Copa 2026 está ativo.
const TopNavSwitcher = () => {
  const { isWorldCupMode } = useWorldCupMode();
  return isWorldCupMode ? <WorldCupDesktopTopNav /> : <DesktopTopNav />;
};

// Wrapper para aplicar padding-top correto em mobile quando o Modo Copa
// está ativo (a barra Copa também aparece no mobile/PWA, ao contrário da
// DesktopTopNav normal que é md+ only).
const AppShellContent = ({ children }: { children: React.ReactNode }) => {
  const { isWorldCupMode } = useWorldCupMode();
  return (
    <div
      className={cn(
        "w-full max-w-full overflow-x-hidden relative md:pt-14",
        isWorldCupMode && "pt-[88px]",
      )}
      style={{
        paddingBottom: isNative
          ? "calc(72px + env(safe-area-inset-bottom, 0px))"
          : undefined,
      }}
    >
      {children}
    </div>
  );
};

const AppContent = () => {
  // Atalhos de teclado: o hook em si já é no-op em nativo (sem teclado físico).
  useKeyboardShortcuts();
  useRealtimeMatches();

  return (
    <>
      <WorldCupModeRedirect />
      <TopNavSwitcher />
      <AppShellContent>
        <FaviconUpdater />
        <AnimatedRoutes />
        <DeferredComponents />
        <EliteAIAssistant />
        <Suspense fallback={null}>
          <IntelligenceUpdateBanner />
        </Suspense>
        <OfflineBanner />
      </AppShellContent>
      <NavigationSwitcher />
      <Toaster />
      <Sonner />
      {NativeBridges && (
        <Suspense fallback={null}>
          <NativeBridges />
        </Suspense>
      )}
    </>
  );
};

const App = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <HelmetProvider>
            <I18nextProvider i18n={i18n}>
              <AuthProvider>
                <SubscriptionProvider>
                  <WorldCupModeProvider>
                    <MascotProvider>
                      <UpgradeTriggersProvider>
                        <AppContent />
                        <LiquidGlassDebug />
                      </UpgradeTriggersProvider>
                    </MascotProvider>
                  </WorldCupModeProvider>
                </SubscriptionProvider>
              </AuthProvider>
            </I18nextProvider>
          </HelmetProvider>
        </QueryClientProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
