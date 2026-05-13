import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { DownloadIcon, CloseIcon, PlusIcon } from "@/components/icons";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

// Inline icons
const ShareIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M4 12V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 6L12 2L8 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 2V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SmartphoneIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 18H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const InstallAppBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if dismissed in session
    const dismissed = sessionStorage.getItem("install-banner-dismissed");
    if (dismissed) setIsDismissed(true);

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    // Check if iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(isIOSDevice);

    // Listen for install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setIsInstalled(true);
    }

    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem("install-banner-dismissed", "true");
  };

  // Don't show if installed, dismissed, or on desktop
  if (isInstalled || isDismissed) return null;
  
  // Only show on mobile
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  if (!isMobile) return null;

  return (
    <>
      {/* Main Install Banner - positioned above bottom nav */}
      <div 
        className="fixed left-2 right-2 sm:left-3 sm:right-3 z-40 md:hidden animate-slide-up max-w-[calc(100vw-1rem)]"
        style={{ bottom: 'calc(70px + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="bg-card/95 backdrop-blur-xl border border-border/60 rounded-2xl p-4 shadow-2xl">
          <button
            onClick={handleDismiss}
            className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-muted transition-colors"
            aria-label="Fechar"
          >
            <CloseIcon size={16} className="text-muted-foreground" />
          </button>

          <div className="flex items-center gap-3">
            {/* App Icon */}
            <img
              src="/favicon.png"
              alt="TipsterMax"
              className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
            />

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm text-foreground">
                Instale o TipsterMax
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                Acesso rápido às análises direto da tela inicial
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-3 flex gap-2">
            {isIOS ? (
              <Button
                variant="default"
                size="sm"
                className="flex-1 h-10 text-sm font-medium"
                onClick={() => setShowIOSGuide(true)}
              >
                <ShareIcon size={16} className="mr-2" />
                Como instalar
              </Button>
            ) : deferredPrompt ? (
              <Button
                variant="default"
                size="sm"
                className="flex-1 h-10 text-sm font-medium"
                onClick={handleInstall}
              >
                <DownloadIcon size={16} className="mr-2" />
                Instalar agora
              </Button>
            ) : (
              <Button
                variant="default"
                size="sm"
                className="flex-1 h-10 text-sm font-medium"
                onClick={() => navigate("/install")}
              >
                <DownloadIcon size={16} className="mr-2" />
                Ver instruções
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* iOS Installation Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-end justify-center p-4 animate-fade-in">
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-5 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Instalar no iPhone/iPad</h3>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="p-2 rounded-full hover:bg-muted transition-colors"
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold flex-shrink-0">
                  1
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Toque em Compartilhar</p>
                  <div className="flex items-center gap-2 mt-1 text-muted-foreground text-xs">
                    <ShareIcon size={16} />
                    <span>Ícone na barra do Safari</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold flex-shrink-0">
                  2
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Adicionar à Tela de Início</p>
                  <div className="flex items-center gap-2 mt-1 text-muted-foreground text-xs">
                    <PlusIcon size={16} />
                    <span>Role para baixo no menu</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold flex-shrink-0">
                  3
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Confirme tocando em "Adicionar"</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    O app aparecerá na sua tela inicial
                  </p>
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => setShowIOSGuide(false)}
            >
              Entendi
            </Button>
          </div>
        </div>
      )}
    </>
  );
};
