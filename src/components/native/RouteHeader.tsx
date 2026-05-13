import { type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import NativeBackButton from "@/components/NativeBackButton";
import { cn } from "@/lib/utils";

export interface RouteHeaderEndpoint {
  label: string;
  sublabel?: string;
}

export interface RouteHeaderProps {
  from: RouteHeaderEndpoint;
  to: RouteHeaderEndpoint;
  /** Conteúdo entre os dois nomes (ex: placar, minuto). Default = chevron. */
  separator?: ReactNode;
  rightAction?: ReactNode;
  onBack?: () => void;
  fallbackTo?: string;
  className?: string;
}

export const RouteHeader = ({
  from,
  to,
  separator,
  rightAction,
  onBack,
  fallbackTo,
  className,
}: RouteHeaderProps) => {
  return (
    <header
      className={cn(
        "w-full flex items-center gap-2 px-2 py-2",
        "bg-background/85 backdrop-blur-xl border-b border-border/40",
        className,
      )}
    >
      <div className="shrink-0">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="inline-flex items-center justify-center h-10 w-10 -ml-1 rounded-md hover:bg-primary/[0.06] active:bg-primary/[0.10] transition-colors"
          >
            <span className="sr-only">Voltar</span>
            <ChevronRight className="h-5 w-5 rotate-180" />
          </button>
        ) : (
          <NativeBackButton fallbackTo={fallbackTo} label="" />
        )}
      </div>

      <div className="flex-1 min-w-0 flex items-center justify-center gap-2">
        <div className="min-w-0 text-right">
          <div className="text-[15px] font-semibold leading-tight truncate">
            {from.label}
          </div>
          {from.sublabel && (
            <div className="text-[11px] text-muted-foreground leading-tight truncate">
              {from.sublabel}
            </div>
          )}
        </div>

        <div className="shrink-0 text-muted-foreground flex items-center justify-center">
          {separator ?? <ChevronRight className="h-4 w-4" />}
        </div>

        <div className="min-w-0 text-left">
          <div className="text-[15px] font-semibold leading-tight truncate">
            {to.label}
          </div>
          {to.sublabel && (
            <div className="text-[11px] text-muted-foreground leading-tight truncate">
              {to.sublabel}
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 min-w-10 flex items-center justify-end">
        {rightAction}
      </div>
    </header>
  );
};

export default RouteHeader;