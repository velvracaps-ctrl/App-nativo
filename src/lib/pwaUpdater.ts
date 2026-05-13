import { APP_VERSION } from "./pwaVersion";

const VERSION_KEY = "tm_app_version";

const isIOS = (): boolean => {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Mac") && "ontouchend" in document);
};

const isStandalone = (): boolean => {
  if (typeof window === "undefined") return false;
  // iOS Safari standalone
  // @ts-ignore - non-standard but supported on iOS
  if (window.navigator.standalone === true) return true;
  return window.matchMedia?.("(display-mode: standalone)").matches ?? false;
};

const isPreviewHost = (): boolean => {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return (
    h.includes("id-preview--") ||
    h.includes("lovableproject.com") ||
    h.includes("lovable.app") === false && h.includes("lovable")
  );
};

const isInIframe = (): boolean => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

/**
 * Limpa TUDO que o WebKit/iOS possa estar segurando: SW, Cache Storage,
 * sessionStorage e IndexedDBs do Workbox.
 */
export const nukeAllPWACaches = async (): Promise<void> => {
  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
    }

    if ("caches" in window) {
      const names = await caches.keys();
      await Promise.all(names.map((n) => caches.delete(n).catch(() => false)));
    }

    try {
      sessionStorage.clear();
    } catch {
      /* noop */
    }

    if ("indexedDB" in window && "databases" in indexedDB) {
      try {
        // @ts-ignore - databases() é experimental
        const dbs: Array<{ name?: string }> = await indexedDB.databases();
        await Promise.all(
          dbs
            .filter((db) => db.name && /workbox|cache|sw-/i.test(db.name))
            .map(
              (db) =>
                new Promise((resolve) => {
                  const req = indexedDB.deleteDatabase(db.name as string);
                  req.onsuccess = () => resolve(true);
                  req.onerror = () => resolve(false);
                  req.onblocked = () => resolve(false);
                })
            )
        );
      } catch {
        /* noop */
      }
    }
  } catch (err) {
    console.warn("[PWA] nukeAllPWACaches falhou:", err);
  }
};

/** Reload com cache-bust por query string (força WebKit a buscar do servidor). */
export const hardReloadWithCacheBust = (): void => {
  const url = new URL(window.location.href);
  url.searchParams.set("_v", APP_VERSION);
  url.searchParams.set("_cb", Date.now().toString());
  window.location.replace(url.toString());
};

/**
 * Atualiza dinamicamente o <link rel="icon"> e os apple-touch-icon com
 * query string da versão atual. Isso força o Safari a re-baixar o ícone
 * sem precisar reinstalar o PWA na próxima vez que o sistema fizer cache.
 */
export const refreshIconLinksInDOM = (): void => {
  if (typeof document === "undefined") return;
  const v = `?v=${APP_VERSION}`;

  const selectors = [
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="apple-touch-icon"]',
    'link[rel="apple-touch-icon-precomposed"]',
    'link[rel="manifest"]',
  ];

  selectors.forEach((sel) => {
    document.querySelectorAll<HTMLLinkElement>(sel).forEach((link) => {
      try {
        const url = new URL(link.href, window.location.origin);
        url.searchParams.set("v", APP_VERSION);
        link.href = url.pathname + url.search;
      } catch {
        link.href = `${link.getAttribute("href")}${
          link.getAttribute("href")?.includes("?") ? "&" : "?"
        }${v.slice(1)}`;
      }
    });
  });
};

/**
 * Registra listeners do SW: quando uma nova versão estiver pronta,
 * faz nuke total de caches e recarrega com cache-bust. Em iOS standalone
 * também atualiza os <link> de ícone para refresh imediato em background.
 */
export const setupAutoPWAUpdate = (): void => {
  if (typeof window === "undefined") return;
  if (isPreviewHost() || isInIframe()) {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => {
          registration.unregister().catch(() => undefined);
        });
      });
    }
    return;
  }
  if (!("serviceWorker" in navigator)) return;

  // 1) Cache-bust dos <link> de ícone na inicialização
  try {
    refreshIconLinksInDOM();
  } catch {
    /* noop */
  }

  // 2) Detecta mudança de versão do app e força nuke + reload
  try {
    const last = localStorage.getItem(VERSION_KEY);
    if (last && last !== APP_VERSION) {
      console.log("[PWA] Nova versão detectada:", last, "→", APP_VERSION);
      localStorage.setItem(VERSION_KEY, APP_VERSION);
      nukeAllPWACaches().finally(() => {
        setTimeout(hardReloadWithCacheBust, 250);
      });
      return;
    }
    if (!last) localStorage.setItem(VERSION_KEY, APP_VERSION);
  } catch {
    /* noop */
  }

  // 3) Listeners do SW
  navigator.serviceWorker.ready
    .then((registration) => {
      // Verifica updates a cada 30s
      const tick = () => registration.update().catch(() => undefined);
      const interval = window.setInterval(tick, 30_000);
      // Verifica imediatamente também
      tick();

      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        if (!newWorker) return;
        newWorker.addEventListener("statechange", async () => {
          if (
            newWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            console.log("[PWA] Nova versão do SW instalada — atualizando...");
            // Pede skipWaiting (caso o SW escute)
            try {
              newWorker.postMessage({ type: "SKIP_WAITING" });
            } catch {
              /* noop */
            }
            // iOS standalone: limpeza agressiva + cache-bust reload
            await nukeAllPWACaches();
            setTimeout(
              () =>
                isIOS() || isStandalone()
                  ? hardReloadWithCacheBust()
                  : window.location.reload(),
              250
            );
          }
        });
      });

      // Cleanup nunca chamado em app normal — ok
      window.addEventListener("beforeunload", () => clearInterval(interval), {
        once: true,
      });
    })
    .catch(() => undefined);

  // 4) Quando o SW assumir controle, recarrega
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloading) return;
    reloading = true;
    console.log("[PWA] controllerchange → reload");
    if (isIOS() || isStandalone()) hardReloadWithCacheBust();
    else window.location.reload();
  });
};