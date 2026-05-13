import React, { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const APP_ICON_PATH = "current/app-icon.png";
const LS_KEY = "tm_custom_app_icon_url";

const setIconHref = (href: string) => {
  // Atualiza/insere todos os links de ícone com a nova URL + cache-bust
  const cacheBuster = `?t=${Date.now()}`;
  const fullHref = href.includes("?") ? `${href}&_t=${Date.now()}` : `${href}${cacheBuster}`;

  const selectors = [
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="apple-touch-icon"]',
    'link[rel="apple-touch-icon-precomposed"]',
  ];

  selectors.forEach((sel) => {
    const links = document.querySelectorAll<HTMLLinkElement>(sel);
    if (links.length === 0) {
      const link = document.createElement("link");
      link.rel = sel.match(/rel="([^"]+)"/)?.[1] ?? "icon";
      link.href = fullHref;
      document.head.appendChild(link);
    } else {
      links.forEach((link) => {
        link.href = fullHref;
      });
    }
  });
};

export const FaviconUpdater = () => {
  useEffect(() => {
    // 1) Aplicar imediatamente o último ícone salvo localmente (rápido)
    try {
      const cached = localStorage.getItem(LS_KEY);
      if (cached) setIconHref(cached);
      else setIconHref("/favicon.png");
    } catch {
      setIconHref("/favicon.png");
    }

    // 2) Buscar a URL pública mais recente do bucket app-icons (caso tenha sido atualizado)
    try {
      const { data } = supabase.storage.from("app-icons").getPublicUrl(APP_ICON_PATH);
      if (data?.publicUrl) {
        // Verifica se o arquivo existe fazendo um HEAD
        fetch(data.publicUrl, { method: "HEAD", cache: "no-cache" })
          .then((res) => {
            if (res.ok) {
              setIconHref(data.publicUrl);
              localStorage.setItem(LS_KEY, data.publicUrl);
            }
          })
          .catch(() => undefined);
      }
    } catch {
      /* noop */
    }
  }, []);

  return null;
};
