import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { NativeBackButton } from "@/components/NativeBackButton";
import { WorldCupThemeToggle } from "@/components/worldcup/WorldCupThemeToggle";

interface WorldCupPageShellProps {
  title: string;
  subtitle?: string;
  backTo?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Shell padrão para subpáginas do Modo Copa 2026.
 * - PageHeader sticky com NativeBackButton (gesto/swipe e botão hardware seguem funcionando)
 * - Respeita safe-area e o bottom-nav (pb-24 mobile)
 * - Mantém max-width consistente com a home da Copa
 */
export const WorldCupPageShell = ({
  title,
  subtitle,
  backTo = "/copa-2026",
  actions,
  children,
  className,
}: WorldCupPageShellProps) => {
  return (
    <div className="min-h-screen bg-background w-full max-w-full overflow-x-hidden">
      <header
        className={cn(
          "sticky top-0 z-40 w-full border-b border-border/40",
          "bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/70",
          "safe-area-top",
        )}
      >
        <div className="mx-auto flex max-w-lg md:max-w-6xl items-center gap-2 px-3 md:px-8 py-2.5">
          <NativeBackButton fallbackTo={backTo} />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold leading-tight text-foreground">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
          <WorldCupThemeToggle className="shrink-0" />
        </div>
      </header>

      <main
        className={cn(
          "mx-auto max-w-lg md:max-w-6xl px-4 md:px-8 pt-4 md:pt-6 pb-24 md:pb-12 w-full",
          className,
        )}
      >
        {children}
      </main>
    </div>
  );
};

export default WorldCupPageShell;
