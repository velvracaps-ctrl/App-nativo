import { useEffect, useState } from "react";
import { ScanFace, Fingerprint, ShieldCheck } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  authenticateBiometric,
  checkBiometricCapability,
  type BiometryKind,
} from "@/lib/native";
import { isNative } from "@/lib/platform";
import {
  isBiometricLockEnabled,
  setBiometricLockEnabled,
} from "@/hooks/useBiometricLock";

/**
 * Toggle de "Bloqueio biométrico" para a tela de Perfil/Configurações.
 * Só aparece em build nativo com biometria disponível.
 */
export const BiometricLockToggle = () => {
  const { toast } = useToast();
  const [capability, setCapability] = useState<{ available: boolean; kind: BiometryKind }>({
    available: false,
    kind: "none",
  });
  const [enabled, setEnabled] = useState<boolean>(isBiometricLockEnabled());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    checkBiometricCapability().then((c) => {
      if (alive) setCapability(c);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!isNative || !capability.available) return null;

  const isFace = capability.kind === "faceId" || capability.kind === "face";
  const Icon = isFace ? ScanFace : Fingerprint;
  const labelKind = isFace ? "Face ID" : capability.kind === "touchId" ? "Touch ID" : "Biometria";

  const handleToggle = async (next: boolean) => {
    if (busy) return;
    setBusy(true);
    if (next) {
      const r = await authenticateBiometric(`Confirme com ${labelKind} para ativar o bloqueio`);
      if (r.ok) {
        setBiometricLockEnabled(true);
        setEnabled(true);
        toast({
          title: "Bloqueio ativado",
          description: `O app pedirá ${labelKind} ao abrir.`,
        });
      } else {
        toast({
          title: "Não foi possível ativar",
          description: "Autenticação biométrica falhou.",
          variant: "destructive",
        });
      }
    } else {
      const r = await authenticateBiometric(`Confirme com ${labelKind} para desativar o bloqueio`);
      if (r.ok) {
        setBiometricLockEnabled(false);
        setEnabled(false);
        toast({ title: "Bloqueio desativado" });
      }
    }
    setBusy(false);
  };

  return (
    <Card className="p-4 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium">Bloqueio com {labelKind}</p>
          <ShieldCheck className="h-3.5 w-3.5 text-primary/70" />
        </div>
        <p className="text-xs text-muted-foreground">
          Pede {labelKind} ao abrir o app ou voltar do segundo plano.
        </p>
      </div>
      <Switch checked={enabled} onCheckedChange={handleToggle} disabled={busy} />
    </Card>
  );
};

export default BiometricLockToggle;