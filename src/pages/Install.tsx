import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import tipsterMaxLogo from "@/assets/tipstermax-logo.png";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { 
  DownloadIcon, 
  CheckCircleIcon, 
  ArrowLeftIcon,
  CloseIcon
} from "@/components/icons";

// Local icon definitions
const ShareIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth={1.5} />
    <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth={1.5} />
    <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth={1.5} />
    <path d="M8.59 13.51L15.42 17.49" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M15.41 6.51L8.59 10.49" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

const SmartphoneIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="5" y="2" width="14" height="20" rx="3" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 18H12.01" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
  </svg>
);

const ShieldCheckIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BoltIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BellIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Install = () => {
  const navigate = useNavigate();
  const [isIOS, setIsIOS] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [installable, setInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(iOS);

    const isPWAInstalled = (window as any).matchMedia('(display-mode: standalone)').matches || 
                           (window as any).navigator.standalone === true;
    if (isPWAInstalled) {
      setIsInstalled(true);
      setInstallable(false);
      return;
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setInstallable(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setInstallable(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      setInstallable(false);
    }
  };

  const handleContinue = () => {
    navigate('/');
  };

  const features = [
    { icon: BoltIcon, label: "Acesso instantâneo", desc: "Sem digitar URLs" },
    { icon: BellIcon, label: "Notificações push", desc: "Alertas de palpites e jogos ao vivo" },
    { icon: ShieldCheckIcon, label: "Funciona offline", desc: "Cache inteligente de dados" },
  ];

  if (isInstalled) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="relative mx-auto mb-6">
            <div className="absolute inset-0 rounded-2xl bg-primary/30 blur-2xl" />
            <img src={tipsterMaxLogo} alt="TipsterMax" className="relative w-24 h-24 rounded-2xl object-cover shadow-2xl" />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-4">
            <CheckCircleIcon size={18} />
            <span className="text-sm font-medium">App instalado com sucesso</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">TipsterMax instalado</h1>
          <p className="text-sm text-muted-foreground mb-8 max-w-xs mx-auto">
            O app está na sua tela inicial. Toque no ícone para abrir com acesso direto às análises com IA.
          </p>
          <Button onClick={handleContinue} className="w-full max-w-xs">
            Abrir o App
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      
      {/* Header */}
      <div className="relative z-10 px-4 pt-6 pb-2">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeftIcon size={20} />
          <span className="text-sm">Voltar</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center px-6 pt-4 pb-8 relative z-10">
        {/* App Icon & Title */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="relative mx-auto mb-5">
            <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl animate-pulse" />
            <img 
              src={tipsterMaxLogo} 
              alt="TipsterMax" 
              className="relative w-28 h-28 rounded-2xl object-cover shadow-2xl ring-1 ring-white/10" 
            />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Instale o TipsterMax</h1>
          <p className="text-sm text-muted-foreground mt-1.5 max-w-xs mx-auto leading-relaxed">
            Análises multiagente com IA direto na sua tela inicial — sem depender do navegador
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-3 w-full max-w-sm mb-8"
        >
          {features.map((f, i) => (
            <div 
              key={i} 
              className="flex flex-col items-center text-center p-3 rounded-xl bg-card/60 border border-border/50 backdrop-blur-sm"
            >
              <f.icon size={22} className="text-primary mb-2" />
              <span className="text-[11px] font-medium text-foreground leading-tight">{f.label}</span>
              <span className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{f.desc}</span>
            </div>
          ))}
        </motion.div>

        {/* Install Actions */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full max-w-sm space-y-3"
        >
          {isIOS ? (
            <div className="space-y-3">
              <div className="bg-card/80 border border-border/60 rounded-xl p-4">
                <h2 className="font-semibold text-sm text-foreground mb-3">Instalar no iPhone/iPad</h2>
                <ol className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">1</span>
                    </div>
                    <div>
                      <p className="text-sm text-foreground">Toque em <span className="font-medium">Compartilhar</span></p>
                      <p className="text-xs text-muted-foreground">Ícone <ShareIcon size={12} className="inline mx-0.5" /> na barra do Safari</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">2</span>
                    </div>
                    <div>
                      <p className="text-sm text-foreground">Role e selecione <span className="font-medium">Adicionar à Tela de Início</span></p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">3</span>
                    </div>
                    <div>
                      <p className="text-sm text-foreground">Toque em <span className="font-medium">Adicionar</span></p>
                      <p className="text-xs text-muted-foreground">O ícone aparecerá na sua Home</p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
          ) : (
            <>
              {installable && deferredPrompt ? (
                <Button 
                  className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20" 
                  onClick={installPWA}
                >
                  <DownloadIcon size={20} className="mr-2" />
                  Instalar Aplicativo
                </Button>
              ) : (
                <div className="bg-card/80 border border-border/60 rounded-xl p-4 text-center">
                  <SmartphoneIcon size={32} className="text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Quando disponível, o botão de instalação aparecerá automaticamente. 
                    Você também pode usar o menu do navegador → "Adicionar à tela inicial".
                  </p>
                </div>
              )}
            </>
          )}

          <Button 
            variant="outline" 
            onClick={handleContinue}
            className="w-full h-11"
          >
            Continuar no Navegador
          </Button>
        </motion.div>

        {/* Trust badges */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-auto pt-8 text-center"
        >
          <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest">
            PWA • Sem loja de apps • Atualizações automáticas
          </p>
        </motion.div>
      </div>

      {/* iOS Detailed Guide Modal */}
      <AnimatePresence>
        {showIOSGuide && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-end justify-center p-4"
          >
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="w-full max-w-md bg-card border border-border rounded-2xl p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Como instalar no iOS</h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-2 rounded-full hover:bg-muted transition-colors"
                >
                  <CloseIcon size={20} />
                </button>
              </div>
              {/* ... same steps as above but bigger */}
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base font-bold flex-shrink-0">1</div>
                  <div>
                    <p className="text-base font-medium">Toque em Compartilhar</p>
                    <p className="text-sm text-muted-foreground mt-1">No Safari, toque no ícone de compartilhar na barra inferior</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base font-bold flex-shrink-0">2</div>
                  <div>
                    <p className="text-base font-medium">Adicionar à Tela de Início</p>
                    <p className="text-sm text-muted-foreground mt-1">Role a lista de opções e toque neste item</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base font-bold flex-shrink-0">3</div>
                  <div>
                    <p className="text-base font-medium">Confirme</p>
                    <p className="text-sm text-muted-foreground mt-1">Toque em "Adicionar" no canto superior direito</p>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full mt-5 h-11"
                onClick={() => setShowIOSGuide(false)}
              >
                Entendi
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Install;
