import { useCallback, useEffect, useState } from "react";
import { isNative } from "@/lib/platform";

/**
 * useOtaUpdate — detector fail-soft de atualizações OTA via @capgo/capacitor-updater.
 * Se o plugin não estiver instalado/configurado, vira no-op (status sempre "idle").
 *
 * Estados:
 *  - idle: nada a fazer
 *  - checking: consultando servidor Capgo
 *  - available: bundle pronto para aplicar
 *  - downloading: baixando bundle
 *  - ready: bundle baixado, aguardando reload
 *  - error: falhou em alguma etapa
 */
type Status = "idle" | "checking" | "available" | "downloading" | "ready" | "error";

interface State {
  status: Status;
  version?: string;
  progress?: number;
}

let cachedUpdater: any | null = null;
const loadUpdater = async () => {
  if (!isNative) return null;
  if (cachedUpdater) return cachedUpdater;
  try {
    // Import indireto via Function() para evitar análise estática do Vite —
    // o pacote @capgo/capacitor-updater é opcional e só existe no app nativo.
    const dynamicImport = new Function("m", "return import(m)") as (m: string) => Promise<any>;
    const mod = await dynamicImport("@capgo/capacitor-updater");
    cachedUpdater = mod?.CapacitorUpdater ?? null;
    return cachedUpdater;
  } catch {
    return null;
  }
};

export const useOtaUpdate = (autoCheck = true) => {
  const [state, setState] = useState<State>({ status: "idle" });

  const check = useCallback(async () => {
    const updater = await loadUpdater();
    if (!updater) return;
    try {
      setState({ status: "checking" });
      const latest = await updater.getLatest();
      if (!latest?.version || latest.version === "builtin") {
        setState({ status: "idle" });
        return;
      }
      setState({ status: "available", version: latest.version });
    } catch {
      setState({ status: "error" });
    }
  }, []);

  const apply = useCallback(async () => {
    const updater = await loadUpdater();
    if (!updater) return;
    try {
      setState((s) => ({ ...s, status: "downloading", progress: 0 }));
      const listener = await updater.addListener?.("downloadComplete", () => {
        setState((s) => ({ ...s, status: "ready", progress: 100 }));
      });
      const progressListener = await updater.addListener?.(
        "download",
        (info: { percent: number }) => {
          setState((s) => ({ ...s, status: "downloading", progress: info.percent }));
        },
      );
      const latest = await updater.getLatest();
      const bundle = await updater.download({ url: latest.url, version: latest.version });
      await updater.set({ id: bundle.id });
      // App reload nativo aplica o bundle
      await updater.reload?.();
      listener?.remove?.();
      progressListener?.remove?.();
    } catch {
      setState({ status: "error" });
    }
  }, []);

  useEffect(() => {
    if (!autoCheck) return;
    void check();
  }, [autoCheck, check]);

  return { ...state, check, apply };
};