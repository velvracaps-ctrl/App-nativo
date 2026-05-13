/**
 * Bridge para APIs nativas do Capacitor (haptics, status bar, splash, app).
 * Tudo é "fail-soft": se o plugin não existir ou falhar, vira no-op.
 * Pode ser chamado com segurança no browser.
 */
import { isNative, isIOS, isPreviewSandbox } from "./platform";

// ---------- Haptics ----------
export type HapticIntensity = "light" | "medium" | "heavy" | "success" | "warning" | "error" | "selection";

export const haptic = async (intensity: HapticIntensity = "light"): Promise<void> => {
  if (isPreviewSandbox) return;
  // Native via Capacitor
  if (isNative) {
    try {
      const { Haptics, ImpactStyle, NotificationType } = await import("@capacitor/haptics");
      switch (intensity) {
        case "light":
          return void (await Haptics.impact({ style: ImpactStyle.Light }));
        case "medium":
          return void (await Haptics.impact({ style: ImpactStyle.Medium }));
        case "heavy":
          return void (await Haptics.impact({ style: ImpactStyle.Heavy }));
        case "selection":
          return void (await Haptics.selectionStart().then(() => Haptics.selectionEnd()));
        case "success":
          return void (await Haptics.notification({ type: NotificationType.Success }));
        case "warning":
          return void (await Haptics.notification({ type: NotificationType.Warning }));
        case "error":
          return void (await Haptics.notification({ type: NotificationType.Error }));
      }
    } catch {
      /* fall through */
    }
  }
  // Web fallback — Vibration API (ignorado em iOS Safari)
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      const map: Record<HapticIntensity, number | number[]> = {
        light: 10,
        medium: 20,
        heavy: 35,
        selection: 8,
        success: [15, 30, 15],
        warning: [20, 40, 20],
        error: [30, 60, 30, 60, 30],
      };
      navigator.vibrate(map[intensity]);
    }
  } catch {
    /* noop */
  }
};

// ---------- Status Bar ----------
export const setStatusBarStyle = async (style: "dark" | "light", color?: string): Promise<void> => {
  if (!isNative) return;
  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({ style: style === "dark" ? Style.Dark : Style.Light });
    if (color) {
      // setBackgroundColor é Android-only — ignora silenciosamente em iOS
      try {
        await StatusBar.setBackgroundColor({ color });
      } catch {
        /* iOS ignora */
      }
    }
  } catch {
    /* noop */
  }
};

export const setStatusBarOverlay = async (overlay: boolean): Promise<void> => {
  if (!isNative) return;
  try {
    const { StatusBar } = await import("@capacitor/status-bar");
    await StatusBar.setOverlaysWebView({ overlay });
  } catch {
    /* noop */
  }
};

// ---------- Splash Screen ----------
export const hideNativeSplash = async (): Promise<void> => {
  if (!isNative) return;
  try {
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await SplashScreen.hide({ fadeOutDuration: 300 });
  } catch {
    /* noop */
  }
};

// ---------- App lifecycle ----------
export const onAppResume = (cb: () => void): (() => void) => {
  if (!isNative) {
    // Browser: usa visibilitychange como proxy
    const handler = () => {
      if (document.visibilityState === "visible") cb();
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }
  let remove: (() => void) | null = null;
  (async () => {
    try {
      const { App } = await import("@capacitor/app");
      const sub = await App.addListener("resume", cb);
      remove = () => sub.remove();
    } catch {
      /* noop */
    }
  })();
  return () => {
    if (remove) remove();
  };
};

/** Inicialização única na boot do app (chamar em main.tsx). */
export const initNativeShell = async (): Promise<void> => {
  if (!isNative) return;
  // Status bar dark por padrão (app é dark-first)
  await setStatusBarStyle("dark", "#0F172A");
  // iOS: deixa o webview por baixo da status bar para look edge-to-edge
  if (isIOS) {
    await setStatusBarOverlay(true);
  }
  // Splash nativa esconde após 600ms (logo do React já estará pronta)
  setTimeout(() => {
    hideNativeSplash();
  }, 600);
};

// ---------- Share (sheet nativa do iOS/Android) ----------
export const nativeShare = async (opts: {
  title?: string;
  text?: string;
  url?: string;
  dialogTitle?: string;
}): Promise<{ ok: boolean; activity?: string }> => {
  // Native via Capacitor
  if (isNative) {
    try {
      const { Share } = await import("@capacitor/share");
      const can = await Share.canShare();
      if (!can.value) return { ok: false };
      const res = await Share.share({
        title: opts.title,
        text: opts.text,
        url: opts.url,
        dialogTitle: opts.dialogTitle,
      });
      return { ok: true, activity: res.activityType ?? undefined };
    } catch {
      /* fall through */
    }
  }
  // Web fallback — Web Share API
  try {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      // @ts-ignore
      await navigator.share({ title: opts.title, text: opts.text, url: opts.url });
      return { ok: true };
    }
    if (opts.url && typeof navigator !== "undefined" && (navigator as Navigator).clipboard) {
      await (navigator as Navigator).clipboard.writeText(opts.url);
      return { ok: true, activity: "clipboard" };
    }
  } catch {
    /* noop */
  }
  return { ok: false };
};

// ---------- In-App Browser (SFSafariViewController / Chrome Custom Tabs) ----------
export const openInAppBrowser = async (
  url: string,
  opts?: { presentationStyle?: "fullscreen" | "popover" }
): Promise<void> => {
  if (isNative) {
    try {
      const { Browser } = await import("@capacitor/browser");
      await Browser.open({
        url,
        presentationStyle: opts?.presentationStyle ?? "popover",
        toolbarColor: "#0F172A",
      });
      return;
    } catch {
      /* fall through */
    }
  }
  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }
};

// ---------- Preferences (storage nativo, mais rápido que localStorage no WKWebView) ----------
export const nativeStorage = {
  async get(key: string): Promise<string | null> {
    if (isNative) {
      try {
        const { Preferences } = await import("@capacitor/preferences");
        const r = await Preferences.get({ key });
        return r.value ?? null;
      } catch {
        /* fall through */
      }
    }
    try {
      return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  async set(key: string, value: string): Promise<void> {
    if (isNative) {
      try {
        const { Preferences } = await import("@capacitor/preferences");
        await Preferences.set({ key, value });
        return;
      } catch {
        /* fall through */
      }
    }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
    } catch {
      /* noop */
    }
  },
  async remove(key: string): Promise<void> {
    if (isNative) {
      try {
        const { Preferences } = await import("@capacitor/preferences");
        await Preferences.remove({ key });
        return;
      } catch {
        /* fall through */
      }
    }
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(key);
    } catch {
      /* noop */
    }
  },
};

// ---------- Network status ----------
export type NetworkStatus = {
  connected: boolean;
  connectionType: "wifi" | "cellular" | "none" | "unknown";
};

export const getNetworkStatus = async (): Promise<NetworkStatus> => {
  if (isNative) {
    try {
      const { Network } = await import("@capacitor/network");
      const s = await Network.getStatus();
      return {
        connected: s.connected,
        connectionType: (s.connectionType as NetworkStatus["connectionType"]) ?? "unknown",
      };
    } catch {
      /* fall through */
    }
  }
  if (typeof navigator !== "undefined") {
    return {
      connected: navigator.onLine,
      connectionType: navigator.onLine ? "unknown" : "none",
    };
  }
  return { connected: true, connectionType: "unknown" };
};

export const onNetworkChange = (
  cb: (status: NetworkStatus) => void
): (() => void) => {
  let remove: (() => void) | null = null;
  if (isNative) {
    (async () => {
      try {
        const { Network } = await import("@capacitor/network");
        const sub = await Network.addListener("networkStatusChange", (s) => {
          cb({
            connected: s.connected,
            connectionType:
              (s.connectionType as NetworkStatus["connectionType"]) ?? "unknown",
          });
        });
        remove = () => sub.remove();
      } catch {
        /* noop */
      }
    })();
    return () => {
      if (remove) remove();
    };
  }
  const onlineHandler = () => cb({ connected: true, connectionType: "unknown" });
  const offlineHandler = () => cb({ connected: false, connectionType: "none" });
  window.addEventListener("online", onlineHandler);
  window.addEventListener("offline", offlineHandler);
  return () => {
    window.removeEventListener("online", onlineHandler);
    window.removeEventListener("offline", offlineHandler);
  };
};

// ---------- In-App Review (App Store rating prompt) ----------
export const requestAppReview = async (): Promise<{ ok: boolean }> => {
  if (!isNative) return { ok: false };
  try {
    const { InAppReview } = await import("@capacitor-community/in-app-review");
    await InAppReview.requestReview();
    return { ok: true };
  } catch {
    return { ok: false };
  }
};

// ---------- Biometric (Face ID / Touch ID / Android Biometric) ----------
export type BiometryKind = "faceId" | "touchId" | "fingerprint" | "iris" | "face" | "generic" | "none";

export const checkBiometricCapability = async (): Promise<{
  available: boolean;
  kind: BiometryKind;
}> => {
  if (!isNative) return { available: false, kind: "none" };
  try {
    const { BiometricAuth, BiometryType } = await import("@aparajita/capacitor-biometric-auth");
    const r = await BiometricAuth.checkBiometry();
    let kind: BiometryKind = "generic";
    switch (r.biometryType) {
      case BiometryType.faceId:
        kind = "faceId";
        break;
      case BiometryType.touchId:
        kind = "touchId";
        break;
      case BiometryType.fingerprintAuthentication:
        kind = "fingerprint";
        break;
      case BiometryType.faceAuthentication:
        kind = "face";
        break;
      case BiometryType.irisAuthentication:
        kind = "iris";
        break;
      case BiometryType.none:
        kind = "none";
        break;
    }
    return { available: Boolean(r.isAvailable), kind };
  } catch {
    return { available: false, kind: "none" };
  }
};

export const isBiometricAvailable = async (): Promise<boolean> => {
  const r = await checkBiometricCapability();
  return r.available;
};

export const authenticateBiometric = async (
  reason = "Confirme sua identidade"
): Promise<{ ok: boolean; error?: string }> => {
  if (!isNative) return { ok: false, error: "not-native" };
  try {
    const { BiometricAuth } = await import("@aparajita/capacitor-biometric-auth");
    await BiometricAuth.authenticate({
      reason,
      cancelTitle: "Cancelar",
      allowDeviceCredential: true,
      iosFallbackTitle: "Usar senha",
      androidTitle: "Autenticação",
      androidSubtitle: reason,
      androidConfirmationRequired: false,
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
};
