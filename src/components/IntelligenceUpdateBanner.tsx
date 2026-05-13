import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { RefreshIcon, CloseIcon, ZapIcon } from "@/components/icons";
import { INTELLIGENCE_VERSION, INTELLIGENCE_RELEASE_NOTES } from "@/lib/pwaVersion";
import { nukeAllPWACaches, hardReloadWithCacheBust } from "@/lib/pwaUpdater";

const STORAGE_KEY = "tm_intelligence_version";
const DISMISS_KEY = "tm_intelligence_dismissed";

/**
 * Banner que avisa quando uma nova versão do sistema de palpites está
 * disponível (web, mobile e PWA). Não recarrega sozinho — usuário decide
 * quando atualizar. Persiste a versão aceita no localStorage para não
 * incomodar de novo até o próximo bump de INTELLIGENCE_VERSION.
 */
export const IntelligenceUpdateBanner = () => {
  const [show, setShow] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    try {
      const last = localStorage.getItem(STORAGE_KEY);
      const dismissed = localStorage.getItem(DISMISS_KEY);

      // Primeira execução: armazena versão sem mostrar banner
      if (!last) {
        localStorage.setItem(STORAGE_KEY, INTELLIGENCE_VERSION);
        return;
      }

      // Mostra apenas se a versão mudou e o usuário não dispensou esta versão
      if (last !== INTELLIGENCE_VERSION && dismissed !== INTELLIGENCE_VERSION) {
        setShow(true);
      }
    } catch {
      /* noop */
    }
  }, []);

  const handleUpdate = useCallback(async () => {
    setUpdating(true);
    try {
      localStorage.setItem(STORAGE_KEY, INTELLIGENCE_VERSION);
      localStorage.removeItem(DISMISS_KEY);
      await nukeAllPWACaches();
      setTimeout(hardReloadWithCacheBust, 200);
    } catch {
      window.location.reload();
    }
  }, []);

  const handleDismiss = useCallback(() => {
    try {
      localStorage.setItem(DISMISS_KEY, INTELLIGENCE_VERSION);
    } catch {
      /* noop */
    }
    setShow(false);
  }, []);

  if (!show) return null;

  return (
    <div
      className="fixed top-3 left-3 right-3 sm:top-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:max-w-md z-[9999] animate-fade-in"
      role="status"
      aria-live="polite"
    >
      <div className="rounded-xl border border-primary/30 bg-gradient-to-br from-primary/15 via-background/95 to-background/95 backdrop-blur-md shadow-[0_8px_32px_-8px_hsl(var(--primary)/0.4)] p-4">
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5 p-2 rounded-lg bg-primary/15 text-primary">
            <ZapIcon size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-sm">Nova versão dos palpites</p>
              <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/20 text-primary font-mono">
                {INTELLIGENCE_VERSION}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 leading-snug">
              {INTELLIGENCE_RELEASE_NOTES}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Button
                size="sm"
                onClick={handleUpdate}
                disabled={updating}
                className="h-8 text-xs gap-1.5"
              >
                <RefreshIcon size={14} className={updating ? "animate-spin" : ""} />
                {updating ? "Atualizando…" : "Atualizar agora"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDismiss}
                disabled={updating}
                className="h-8 text-xs text-muted-foreground"
              >
                Depois
              </Button>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            disabled={updating}
            aria-label="Fechar"
            className="shrink-0 p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default IntelligenceUpdateBanner;