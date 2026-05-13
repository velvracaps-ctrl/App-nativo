import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { NativeBackButton } from "@/components/NativeBackButton";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Rota fallback caso não exista histórico */
  backTo?: string;
  /** Slot à direita (ações: share, favorite, settings...) */
  actions?: ReactNode;
  /** Sticky por padrão (true). */
  sticky?: boolean;
  className?: string;
}

/**
 * PageHeader — cabeçalho padrão de qualquer página de destino.
 * Sempre exibe botão voltar (NativeBackButton) + título + ações opcionais.
 *
 * Padrão de uso (junto com InfoDisclosure):
 *   - Mobile: a info abre como Drawer (InfoDisclosure cuida)
 *   - Desktop: a info navega para uma página dedicada que usa <PageHeader>
 */
export const PageHeader = ({
  title,
  subtitle,
  backTo,
  actions,
  sticky = true,
  className,
}: PageHeaderProps) => {
  return (
    <header
      className={cn(
        "z-30 w-full border-b border-border/60",
        "bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70",
        sticky && "sticky top-0",
        "safe-area-inset",
        className,
      )}
    >
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-2 py-2 sm:px-4">
        <NativeBackButton fallbackTo={backTo} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold leading-tight">{title}</h1>
          {subtitle && (
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
      </div>
    </header>
  );
};

export default PageHeader;
