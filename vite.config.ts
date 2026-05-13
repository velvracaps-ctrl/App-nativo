import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      devOptions: {
        enabled: false,
      },
      // FORÇA atualização imediata do SW sem esperar fechar abas
      selfDestroying: false,
      includeAssets: ["favicon-v4.png", "icon-192-v4.png", "icon-512-v4.png", "apple-touch-icon-v4.png"],
      manifest: {
        name: "TipsterMax - Análise Multiagente com IA",
        short_name: "TipsterMax",
        description: "Painel de especialistas IA: Estatística, Contexto, Mercado, Risco e Juiz Final. Encontramos erros de mercado.",
        theme_color: "#10B981",
        background_color: "#0F172A",
        display: "standalone",
        orientation: "portrait-primary",
        start_url: "/",
        scope: "/",
        icons: [
          {
            src: "/icon-192-v4.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "/icon-512-v4.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "/icon-512-v4.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable"
          }
        ],
        categories: ["sports", "entertainment", "utilities"],
        shortcuts: [
          {
            name: "Jogos ao Vivo",
            short_name: "Ao Vivo",
            url: "/?tab=live",
            icons: []
          },
          {
            name: "Comunidade",
            short_name: "Comunidade",
            url: "/community",
            icons: []
          }
        ]
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        // CRÍTICO: Skip waiting força atualização imediata
        skipWaiting: true,
        clientsClaim: true,
        // IMPORTANTE: Não cachear NADA dinâmico
        navigateFallbackDenylist: [/^\/api/, /^\/auth/, /^\/~oauth/, /supabase/, /\.supabase\.co/],
        // Limpar caches antigos
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // API do Supabase - SEMPRE buscar do servidor (NetworkOnly) 
            urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
            handler: "NetworkOnly",
            options: {
              cacheName: "supabase-api-v2"
            }
          },
          {
            // Qualquer chamada REST - Network Only
            urlPattern: /\/rest\/v1\//i,
            handler: "NetworkOnly",
            options: {
              cacheName: "rest-api-v2"
            }
          },
          {
            // Logos de times - cache com revalidação rápida
            urlPattern: /media\.api-sports\.io/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "team-logos-v2",
              expiration: {
                maxEntries: 500,
                maxAgeSeconds: 60 * 60 * 12 // 12 horas
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache-v2",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "gstatic-fonts-cache-v2",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
