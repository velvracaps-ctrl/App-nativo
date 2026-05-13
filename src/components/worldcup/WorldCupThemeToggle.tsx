import { useWorldCupMode } from "@/contexts/WorldCupModeContext";
import { cn } from "@/lib/utils";

interface WorldCupThemeToggleProps {
  className?: string;
  variant?: "chip" | "icon";
}

/**
 * Toggle de tema (Claro / Escuro) exclusivo do Modo Copa.
 * - Persistido em localStorage via WorldCupModeContext
 * - Usa apenas tokens semânticos
 * - Variante "chip" exibe rótulo; "icon" só ponto + sigla compacta
 */
export const WorldCupThemeToggle = ({
  className,
  variant = "chip",
}: WorldCupThemeToggleProps) => {
  const { wcTheme, toggleWcTheme } = useWorldCupMode();
  const isLight = wcTheme === "light";

  return (
    <button
      type="button"
      onClick={toggleWcTheme}
      aria-label={isLight ? "Mudar para tema escuro" : "Mudar para tema claro"}
      aria-pressed={isLight}
      title={isLight ? "Tema claro ativo" : "Tema escuro ativo"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-card/60",
        "text-foreground/80 hover:text-foreground hover:border-border transition-colors",
        "font-semibold uppercase tracking-[0.16em]",
        variant === "chip" ? "h-7 px-2.5 text-[10px]" : "h-7 w-7 justify-center text-[10px]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isLight ? "bg-primary" : "bg-foreground/70",
        )}
      />
      {variant === "chip" && <span>{isLight ? "Claro" : "Escuro"}</span>}
    </button>
  );
};

export default WorldCupThemeToggle;