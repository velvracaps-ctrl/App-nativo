import { useEffect, useState } from "react";
import { ScanFace, Fingerprint, Loader2 } from "lucide-react";
import { useBiometricLock } from "@/hooks/useBiometricLock";
import { Button } from "@/components/ui/button";

/**
 * Overlay full-screen exibido enquanto o app estiver bloqueado por biometria.
 * Tenta autenticar automaticamente assim que o overlay aparece.
 */
export const BiometricLockOverlay = () => {
  const { locked, unlock, capability } = useBiometricLock();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isFace = capability.kind === "faceId" || capability.kind === "face";
  const Icon = isFace ? ScanFace : Fingerprint;
  const label = isFace ? "Desbloquear com Face ID" : "Desbloquear com biometria";

  const tryUnlock = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await unlock();
    setBusy(false);
    if (!r.ok) setError("Não foi possível autenticar. Toque para tentar novamente.");
  };

  // Auto-prompt quando o overlay aparece
  useEffect(() => {
    if (locked) {
      tryUnlock();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);

  if (!locked) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/95 backdrop-blur-xl"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Bloqueio biométrico"
    >
      <div className="flex flex-col items-center gap-6 px-8 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/30">
          {busy ? (
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          ) : (
            <Icon className="h-12 w-12 text-primary" strokeWidth={1.5} />
          )}
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">TipsterMax bloqueado</h2>
          <p className="text-sm text-muted-foreground max-w-xs">
            {busy ? "Aguardando autenticação…" : label}
          </p>
        </div>
        {error && (
          <p className="text-sm text-destructive max-w-xs">{error}</p>
        )}
        <Button onClick={tryUnlock} disabled={busy} size="lg" className="min-w-[200px]">
          {busy ? "Autenticando…" : "Tentar novamente"}
        </Button>
      </div>
    </div>
  );
};

export default BiometricLockOverlay;