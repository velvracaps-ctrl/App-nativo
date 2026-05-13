import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { useHaptics } from "@/hooks/useHaptics";
import { cn } from "@/lib/utils";

export interface FloatingActionButtonProps {
  icon: ReactNode;
  ariaLabel: string;
  onClick?: () => void;
  /** Texto opcional ao lado do ícone (vira pill estendido). */
  label?: string;
  /** Mostra label só em telas grandes; em mobile fica circular. Default true. */
  collapseOnMobile?: boolean;
  position?: "br" | "bl";
  className?: string;
  tone?: "emerald" | "amber" | "violet";
}

const TONE: Record<NonNullable<FloatingActionButtonProps["tone"]>, string> = {
  emerald: "from-emerald-500 to-emerald-600 shadow-emerald-500/35",
  amber: "from-amber-500 to-amber-600 shadow-amber-500/35",
  violet: "from-violet-500 to-violet-600 shadow-violet-500/35",
};

export const FloatingActionButton = ({
  icon,
  ariaLabel,
  onClick,
  label,
  collapseOnMobile = true,
  position = "br",
  className,
  tone = "emerald",
}: FloatingActionButtonProps) => {
  const tap = useHaptics();

  return (
    <motion.button
      type="button"
      onClick={() => {
        tap("medium");
        onClick?.();
      }}
      aria-label={ariaLabel}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={cn(
        "fixed z-40",
        position === "br" ? "right-4" : "left-4",
        // Acima da bottom nav (h-16) + safe-area
        "bottom-[calc(env(safe-area-inset-bottom)+5rem)]",
        "inline-flex items-center justify-center gap-2",
        "h-14 px-4 min-w-14 rounded-full",
        "bg-gradient-to-br text-white",
        TONE[tone],
        "shadow-xl",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
        "active:brightness-95",
        className,
      )}
    >
      <span className="[&>svg]:h-6 [&>svg]:w-6" aria-hidden="true">
        {icon}
      </span>
      {label && (
        <span
          className={cn(
            "text-sm font-semibold tracking-tight pr-1",
            collapseOnMobile && "hidden sm:inline",
          )}
        >
          {label}
        </span>
      )}
    </motion.button>
  );
};

export default FloatingActionButton;