import { cn } from "@/lib/utils";

/**
 * Placeholder visual unificado para ferramentas Premium/Elite
 * quando ainda não há cache disponível. Não trava em estado de loading:
 * exibe um esqueleto com shimmer + dica contextual.
 */
interface ToolPlaceholderProps {
  rows?: number;
  rowHeight?: number;
  message?: string;
  hint?: string;
  variant?: "list" | "grid" | "metric";
  className?: string;
}

export function ToolPlaceholder({
  rows = 3,
  rowHeight = 64,
  message = "Preparando análise…",
  hint = "Carregando dados em segundo plano",
  variant = "list",
  className,
}: ToolPlaceholderProps) {
  const items = Array.from({ length: rows });

  return (
    <div className={cn("space-y-3", className)} aria-busy="true" aria-live="polite">
      <div className="flex items-center gap-2 text-xs text-muted-foreground/80">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        <span className="font-medium">{message}</span>
        <span className="text-muted-foreground/60">·</span>
        <span>{hint}</span>
      </div>

      {variant === "grid" ? (
        <div className="grid grid-cols-2 gap-2">
          {items.map((_, i) => (
            <ShimmerBlock key={i} height={rowHeight} delay={i * 120} />
          ))}
        </div>
      ) : variant === "metric" ? (
        <div className="space-y-2">
          <ShimmerBlock height={rowHeight + 24} delay={0} />
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <ShimmerBlock key={i} height={40} delay={i * 100 + 100} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((_, i) => (
            <ShimmerBlock key={i} height={rowHeight} delay={i * 120} />
          ))}
        </div>
      )}
    </div>
  );
}

function ShimmerBlock({ height, delay }: { height: number; delay: number }) {
  return (
    <div
      className="relative overflow-hidden rounded-lg border border-border/40 bg-muted/40"
      style={{ height }}
    >
      <div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/10 to-transparent animate-shimmer-slide"
        style={{ animationDelay: `${delay}ms` }}
      />
    </div>
  );
}

export default ToolPlaceholder;