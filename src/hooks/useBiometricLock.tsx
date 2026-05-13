import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  authenticateBiometric,
  checkBiometricCapability,
  type BiometryKind,
} from "@/lib/native";
import { isNative } from "@/lib/platform";
import { onAppResume } from "@/lib/native";

const STORAGE_KEY = "biometric_lock_enabled";
const UNLOCK_GRACE_MS = 60_000; // 60s sem reautenticar após desbloqueio

let lastUnlockAt = 0;

export const isBiometricLockEnabled = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

export const setBiometricLockEnabled = (enabled: boolean) => {
  try {
    if (enabled) localStorage.setItem(STORAGE_KEY, "1");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
};

/**
 * Bloqueia o app (mostra overlay) sempre que:
 * - Boot do app, se houver usuário logado e o lock estiver habilitado
 * - App volta do background após a janela de graça
 */
export const useBiometricLock = () => {
  const { user, loading } = useAuth();
  const [locked, setLocked] = useState(false);
  const [capability, setCapability] = useState<{ available: boolean; kind: BiometryKind }>({
    available: false,
    kind: "none",
  });

  // Detecta capacidade uma vez
  useEffect(() => {
    let alive = true;
    checkBiometricCapability().then((c) => {
      if (alive) setCapability(c);
    });
    return () => {
      alive = false;
    };
  }, []);

  const shouldLock = isNative && capability.available && !!user && isBiometricLockEnabled();

  // Trava no boot
  useEffect(() => {
    if (loading) return;
    if (shouldLock) setLocked(true);
  }, [loading, shouldLock]);

  // Trava ao voltar do background (após grace window)
  useEffect(() => {
    if (!shouldLock) return;
    const off = onAppResume(() => {
      if (Date.now() - lastUnlockAt > UNLOCK_GRACE_MS) {
        setLocked(true);
      }
    });
    return off;
  }, [shouldLock]);

  const unlock = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    const reason =
      capability.kind === "faceId" || capability.kind === "face"
        ? "Use Face ID para desbloquear"
        : "Use sua biometria para desbloquear";
    const r = await authenticateBiometric(reason);
    if (r.ok) {
      lastUnlockAt = Date.now();
      setLocked(false);
    }
    return r;
  }, [capability.kind]);

  return {
    locked: locked && shouldLock,
    unlock,
    capability,
    enabled: isBiometricLockEnabled(),
  };
};