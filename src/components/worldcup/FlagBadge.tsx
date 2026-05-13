import { cn } from "@/lib/utils";
import { useWorldCupTeamMap } from "@/hooks/useWorldCupTeams";

interface FlagBadgeProps {
  /** ISO-ish country code (BRA, ARG, USA, MEX, etc.) */
  code?: string | null;
  /** Optional emoji fallback when code is missing */
  emoji?: string | null;
  /** Optional official team logo URL (api-football). When present, replaces the code chip. */
  logoUrl?: string | null;
  /** Visual size — default md */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE: Record<NonNullable<FlagBadgeProps["size"]>, string> = {
  sm: "h-7 w-9 text-[10px]",
  md: "h-9 w-12 text-[12px]",
  lg: "h-12 w-16 text-[15px]",
};

const LOGO_SIZE: Record<NonNullable<FlagBadgeProps["size"]>, string> = {
  sm: "h-7 w-7",
  md: "h-9 w-9",
  lg: "h-12 w-12",
};

/**
 * Chip tipográfico de bandeira: mostra o código (BRA) com fundo neutro.
 * Substitui o uso de emojis gigantes de bandeira por uma marca mais
 * "American Premium". O emoji vira um decorativo discreto no canto.
 */
export const FlagBadge = ({ code, emoji, logoUrl, size = "md", className }: FlagBadgeProps) => {
  const label = (code || "—").toString().toUpperCase().slice(0, 3);
  // Auto-resolve official logo from worldcup_teams when not provided explicitly
  const { map } = useWorldCupTeamMap();
  const resolvedLogo = logoUrl ?? (code ? map.get(code.toUpperCase())?.logo_url ?? null : null);

  if (resolvedLogo) {
    return (
      <div
        className={cn(
          "inline-flex items-center justify-center rounded-md bg-muted/40 border border-border/40 p-1",
          LOGO_SIZE[size],
          className,
        )}
        aria-label={code ?? "Seleção"}
      >
        <img
          src={resolvedLogo}
          alt={code ?? "logo"}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-md",
        "bg-muted/40 border border-border/40",
        "font-mono font-semibold tracking-wider text-foreground/90",
        "shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.04)]",
        SIZE[size],
        className,
      )}
      aria-label={code ?? "Selecção"}
    >
      {label}
      {emoji && (
        <span
          aria-hidden
          className="absolute -top-1 -right-1 text-[11px] leading-none opacity-80"
        >
          {emoji}
        </span>
      )}
    </div>
  );
};

export default FlagBadge;