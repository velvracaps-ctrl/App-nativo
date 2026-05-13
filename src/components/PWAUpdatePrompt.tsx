import { useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshIcon, CloseIcon } from '@/components/icons';

// Detecta iOS (iPhone/iPad/iPod) — WebKit precisa de tratamento especial
const isIOS = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) ||
    // iPad no iOS 13+ se identifica como Mac
    (ua.includes('Mac') && 'ontouchend' in document);
};

// Estratégia EXTRA para iOS/WebKit: limpa tudo o que o Safari pode estar segurando
const nukeIOSCaches = async (): Promise<void> => {
  try {
    // 1. Unregister TODOS os service workers
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((r) => r.unregister()));
      console.log('[iOS] Service Workers desregistrados:', registrations.length);
    }

    // 2. Limpar Cache Storage API
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
      console.log('[iOS] Caches limpos:', cacheNames.length);
    }

    // 3. Limpar sessionStorage (mantém localStorage para preservar login)
    try {
      sessionStorage.clear();
    } catch (e) {
      console.warn('[iOS] sessionStorage clear falhou:', e);
    }

    // 4. Limpar IndexedDB de caches do Workbox (se existirem)
    if ('indexedDB' in window && 'databases' in indexedDB) {
      try {
        const dbs = await (indexedDB as any).databases();
        await Promise.all(
          dbs
            .filter((db: any) => db.name && /workbox|cache|sw-/i.test(db.name))
            .map((db: any) => new Promise((resolve) => {
              const req = indexedDB.deleteDatabase(db.name);
              req.onsuccess = () => resolve(true);
              req.onerror = () => resolve(false);
              req.onblocked = () => resolve(false);
            }))
        );
      } catch (e) {
        console.warn('[iOS] IndexedDB cleanup falhou:', e);
      }
    }
  } catch (error) {
    console.error('[iOS] Erro durante limpeza:', error);
  }
};

// Reload com cache-bust via query string (força WebKit a buscar do servidor)
const hardReloadWithCacheBust = (): void => {
  const url = new URL(window.location.href);
  url.searchParams.set('_cb', Date.now().toString());
  window.location.replace(url.toString());
};

// Componente que força atualização do PWA e limpa cache
export const PWAUpdatePrompt = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Verificar se há nova versão do SW
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        // Verificar updates a cada 30 segundos
        const checkForUpdates = () => {
          registration.update().catch(console.error);
        };
        
        const interval = setInterval(checkForUpdates, 30000);
        
        // Listener para quando houver nova versão
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('[SW] Nova versão disponível!');
                setShowPrompt(true);
              }
            });
          }
        });
        
        return () => clearInterval(interval);
      });

      // Listener para quando o SW assumir controle
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('[SW] Controller changed, reloading...');
        window.location.reload();
      });
    }
  }, []);

  // Auto-update após 5 segundos
  useEffect(() => {
    if (showPrompt) {
      const timer = setTimeout(() => {
        handleUpdate();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showPrompt]);

  const handleUpdate = useCallback(async () => {
    setIsUpdating(true);
    
    try {
      // iOS/WebKit: estratégia agressiva extra
      if (isIOS()) {
        console.log('[iOS] Aplicando estratégia WebKit de limpeza total...');
        await nukeIOSCaches();
        // No iOS, reload simples não basta — usar cache-bust
        setTimeout(() => hardReloadWithCacheBust(), 300);
        return;
      }

      // Limpar todos os caches
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => {
            console.log('[SW] Limpando cache:', cacheName);
            return caches.delete(cacheName);
          })
        );
      }

      // Enviar mensagem para SW pular espera
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        if (registration.waiting) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
      }

      // Forçar reload após limpar cache
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error('[SW] Erro ao atualizar:', error);
      if (isIOS()) {
        hardReloadWithCacheBust();
      } else {
        window.location.reload();
      }
    }
  }, []);

  const handleDismiss = () => {
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-[9999] animate-fade-in">
      <div className="bg-primary text-primary-foreground rounded-lg shadow-lg p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <RefreshIcon className={isUpdating ? 'animate-spin' : ''} size={20} />
          <div>
            <p className="font-medium text-sm">Nova versão disponível!</p>
            <p className="text-xs opacity-90">
              {isUpdating ? 'Atualizando...' : 'Atualizando automaticamente em 5s...'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={handleUpdate}
            disabled={isUpdating}
            className="text-xs"
          >
            Atualizar agora
          </Button>
          {!isUpdating && (
            <button 
              onClick={handleDismiss}
              className="p-1 hover:bg-primary-foreground/20 rounded"
            >
              <CloseIcon size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Hook para forçar limpeza de cache ao carregar
export const useCacheBuster = () => {
  useEffect(() => {
    const currentVersion = '2026-icons-faceted-gem-v4-' + new Date().toISOString().slice(0, 10);
    const lastVersion = localStorage.getItem('app_version');
    
    if (lastVersion !== currentVersion) {
      console.log('[Cache] Nova versão detectada, forçando atualização...');
      localStorage.setItem('app_version', currentVersion);

      // iOS/WebKit: estratégia agressiva (unregister SW + nuke caches + cache-bust reload)
      if (isIOS()) {
        console.log('[iOS] Boot com nova versão — limpeza WebKit total...');
        nukeIOSCaches().finally(() => {
          setTimeout(() => hardReloadWithCacheBust(), 300);
        });
        return;
      }

      // Outras plataformas: limpar caches + reload simples
      if ('caches' in window) {
        caches.keys().then((names) => {
          Promise.all(names.map((name) => caches.delete(name))).then(() => {
            console.log('[Cache] Todos os caches limpos, recarregando...');
            window.location.reload();
          });
        });
      }

      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          registrations.forEach((reg) => reg.update());
        });
      }
    }
  }, []);
};
