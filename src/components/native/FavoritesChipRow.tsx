import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { useHaptics } from "@/hooks/useHaptics";
import { cn } from "@/lib/utils";

export interface FavoriteChip {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  active?: boolean;
}

export interface FavoritesChipRowProps {
  chips: FavoriteChip[];
  className?: string;
  /** Habilita scroll-snap para alinhamento perfeito (default true). */
  snap?: boolean;
}

export const FavoritesChipRow = ({ chips, className, snap = true }: FavoritesChipRowProps) => {
  const tap = useHaptics();

  return (
    <div
      className={cn(
        "flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4",
        snap && "snap-x snap-mandatory",
        className,
      )}
      role="list"
    >
      {chips.map((chip) => (
        <motion.button
          key={chip.id}
          role="listitem"
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            tap("light");
            chip.onClick?.();
          }}
          className={cn(
            "shrink-0 inline-flex items-center gap-2 h-11 px-4 rounded-2xl",
            "border text-sm font-medium",
            snap && "snap-start",
            chip.active
              ? "bg-primary/15 border-primary/40 text-primary"
              : "bg-card border-border/50 text-foreground hover:bg-card/80",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
            "transition-colors",
          )}
        >
          {chip.icon && (
            <span
              className="[&>svg]:h-4 [&>svg]:w-4 shrink-0 text-current"
              aria-hidden="true"
            >
              {chip.icon}
            </span>
          )}
          <span className="whitespace-nowrap">{chip.label}</span>
        </motion.button>
      ))}
    </div>
  );
};

export default FavoritesChipRow;