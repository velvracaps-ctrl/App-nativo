/**
 * Detecção centralizada de plataforma — usar em qualquer lugar do app
 * para condicionar features (push, biometria, splash, etc.).
 *
 * - isNative: app rodando dentro do Capacitor (iOS/Android nativo)
 * - isIOS / isAndroid: SO específico (cobre nativo + browser)
 * - isPWA: instalado como PWA (display-mode standalone)
 * - isMobile: dispositivo móvel (UA-based, qualquer browser)
 * - isPreviewSandbox: rodando dentro do iframe do editor Lovable
 */
import { Capacitor } from "@capacitor/core";

const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";

export const isNative: boolean = (() => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
})();

export const nativePlatform: "ios" | "android" | "web" = (() => {
  try {
    const p = Capacitor.getPlatform();
    if (p === "ios" || p === "android") return p;
    return "web";
  } catch {
    return "web";
  }
})();

export const isIOS: boolean =
  nativePlatform === "ios" ||
  /iPad|iPhone|iPod/.test(ua) ||
  (typeof navigator !== "undefined" &&
    ua.includes("Mac") &&
    typeof document !== "undefined" &&
    "ontouchend" in document);

export const isAndroid: boolean =
  nativePlatform === "android" || /Android/i.test(ua);

export const isMobile: boolean =
  isIOS ||
  isAndroid ||
  /webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);

export const isPWA: boolean = (() => {
  if (typeof window === "undefined") return false;
  // iOS Safari standalone (non-standard)
  // @ts-ignore
  if (window.navigator.standalone === true) return true;
  return window.matchMedia?.("(display-mode: standalone)").matches ?? false;
})();

export const isPreviewSandbox: boolean = (() => {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  if (h.includes("id-preview--") || h.includes("lovableproject.com"))
    return true;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

/** App está em modo "instalado" (nativo ou PWA standalone) */
export const isInstalledApp: boolean = isNative || isPWA;
