import { Loader2, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  pull: number;
  refreshing: boolean;
  progress: number;
  threshold?: number;
}

/**
 * Indicador visual nativo-like para pull-to-refresh.
 * Posicione absolute/fixed no topo do container.
 */
export const PullToRefreshIndicator = ({ pull, refreshing, progress }: Props) => {
  if (pull <= 0 && !refreshing) return null;
  const ready = progress >= 1;
  const translate = refreshing ? 60 : Math.min(80, pull * 0.9);

  return (
    <div
      className="pointer-events-none absolute left-0 right-0 top-0 z-30 flex justify-center"
      style={{
        transform: `translate3d(0, ${translate - 40}px, 0)`,
        transition: refreshing ? "transform 200ms ease-out" : "none",
      }}
      aria-hidden
    >
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full",
          "bg-background border border-primary/20 shadow-lg",
          "transition-colors",
          ready && !refreshing && "border-primary text-primary",
        )}
      >
        {refreshing ? (
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
        ) : (
          <ArrowDown
            className={cn(
              "h-4 w-4 transition-transform",
              ready ? "rotate-180" : "rotate-0",
            )}
            style={{ opacity: 0.4 + progress * 0.6 }}
          />
        )}
      </div>
    </div>
  );
};