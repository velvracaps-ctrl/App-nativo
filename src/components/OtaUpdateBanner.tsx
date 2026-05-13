import { useOtaUpdate } from "@/hooks/useOtaUpdate";
import { Button } from "@/components/ui/button";
import { isNative } from "@/lib/platform";

/**
 * Banner discreto exibido quando há nova versão OTA disponível (Capgo).
 * Fail-soft: se Capgo não estiver instalado, não renderiza nada.
 */
export const OtaUpdateBanner: React.FC = () => {
  const { status, version, progress, apply } = useOtaUpdate(true);

  if (!isNative) return null;
  if (status === "idle" || status === "checking" || status === "error") return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[60] rounded-2xl border border-primary/30 bg-card/95 px-4 py-3 shadow-lg backdrop-blur-md"
    >
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">
            {status === "ready" ? "Atualização pronta" : "Nova versão disponível"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {status === "downloading"
              ? `Baixando… ${Math.round(progress ?? 0)}%`
              : version
                ? `Versão ${version}`
                : "Toque para atualizar agora"}
          </p>
        </div>
        <Button
          size="sm"
          variant={status === "ready" ? "default" : "secondary"}
          onClick={() => void apply()}
          disabled={status === "downloading"}
        >
          {status === "ready" ? "Reiniciar" : status === "downloading" ? "..." : "Atualizar"}
        </Button>
      </div>
    </div>
  );
};