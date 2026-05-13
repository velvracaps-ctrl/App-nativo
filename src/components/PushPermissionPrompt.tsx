import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isNative } from "@/lib/platform";
import { requestPushPermission } from "@/hooks/usePushNotifications";

const STORAGE_KEY = "push_prompt_shown";

interface Props {
  /** Quando true, o prompt aparece (controlado pelo "momento de valor") */
  trigger: boolean;
  /** Identificador do gatilho (ex.: "first-bet", "favorite") para idempotência */
  triggerId: string;
  /** Texto contextual sobre o benefício */
  message?: string;
}

/**
 * Card discreto que pede permissão de push em "momentos de valor"
 * (ex.: após criar 1ª aposta virtual, favoritar 1º jogo).
 * Aparece no máximo 1× por gatilho e nunca em web.
 */
export const PushPermissionPrompt = ({ trigger, triggerId, message }: Props) => {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!isNative || !trigger) return;
    try {
      const shown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      if (shown[triggerId]) return;
      // Não mostrar se já temos permissão
      (async () => {
        try {
          const { PushNotifications } = await import("@capacitor/push-notifications");
          const perm = await PushNotifications.checkPermissions();
          if (perm.receive === "granted" || perm.receive === "denied") return;
          setVisible(true);
        } catch {
          /* noop */
        }
      })();
    } catch {
      /* noop */
    }
  }, [trigger, triggerId]);

  const dismiss = () => {
    try {
      const shown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      shown[triggerId] = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shown));
    } catch {
      /* noop */
    }
    setVisible(false);
  };

  const accept = async () => {
    setBusy(true);
    const ok = await requestPushPermission();
    setBusy(false);
    if (ok) {
      toast({ title: "Notificações ativadas", description: "Você receberá alertas em tempo real." });
    }
    dismiss();
  };

  if (!visible) return null;

  return (
    <Card className="relative p-4 border-primary/30 bg-primary/[0.04]">
      <button
        onClick={dismiss}
        aria-label="Fechar"
        className="absolute right-2 top-2 p-1 text-muted-foreground hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Bell className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">Receber alertas em tempo real?</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {message ?? "Avisamos quando suas predições saírem ou houver gols nos jogos favoritos."}
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={accept} disabled={busy}>
              {busy ? "Pedindo…" : "Ativar"}
            </Button>
            <Button size="sm" variant="ghost" onClick={dismiss} disabled={busy}>
              Agora não
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PushPermissionPrompt;