import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useWorldCupMode } from "@/contexts/WorldCupModeContext";
import { haptic } from "@/lib/native";

/**
 * Floating mode switcher (mobile + PWA only).
 * Lets the user instantly jump between:
 *   • Modo Casa     → torcedor / inteligência (trophy)
 *   • Modo Viajante → roteiro / Copa in loco (airplane)
 *
 * Sits just above the WorldCup bottom navigation.
 */
interface WorldCupModeSwitcherProps {
  /**
   * "floating" (default) — fixed-position pill at the top, mobile/PWA only.
   * "inline"             — bare pill to drop inside other UI (desktop top nav).
   */
  variant?: "floating" | "inline";
  className?: string;
}

export const WorldCupModeSwitcher: React.FC<WorldCupModeSwitcherProps> = ({
  variant = "floating",
  className,
}) => {
  const navigate = useNavigate();
  const { isWorldCupMode, isTraveler, setTravelerProfile } = useWorldCupMode();

  if (!isWorldCupMode) return null;

  const choose = (traveler: boolean) => {
    if (traveler !== isTraveler) {
      haptic("medium");
    } else {
      haptic("light");
    }
    setTravelerProfile(traveler);
    navigate(traveler ? "/copa-2026/viajante" : "/copa-2026");
  };

  const pill = (
    <motion.div
      initial={{ opacity: 0, y: variant === "floating" ? 8 : 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "pointer-events-auto relative flex items-center gap-1 p-1 rounded-full",
        "bg-background/85 dark:bg-zinc-900/85 backdrop-blur-xl backdrop-saturate-150",
        "border border-border/60 shadow-[0_8px_28px_-10px_rgba(0,0,0,0.45)]",
        className
      )}
      role="tablist"
      aria-label="Alternar modo Copa 2026"
    >
        {/* Sliding pill */}
        <motion.span
          aria-hidden
          className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-primary/15 ring-1 ring-primary/30"
          animate={{ left: isTraveler ? "calc(50% + 0px)" : "4px" }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
        />

        <button
          type="button"
          role="tab"
          aria-selected={!isTraveler}
          onClick={() => choose(false)}
          className={cn(
            "relative z-10 flex items-center gap-1.5 px-3.5 h-9 rounded-full text-[12px] font-semibold transition-colors",
            !isTraveler ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <TrophyGlyph className="w-4 h-4" />
          <span>Casa</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={isTraveler}
          onClick={() => choose(true)}
          className={cn(
            "relative z-10 flex items-center gap-1.5 px-3.5 h-9 rounded-full text-[12px] font-semibold transition-colors",
            isTraveler ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <PlaneGlyph className="w-4 h-4" />
          <span>Viajante</span>
        </button>
    </motion.div>
  );

  if (variant === "inline") return pill;

  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 z-[60] md:hidden pointer-events-none"
      style={{
        top: "calc(8px + env(safe-area-inset-top, 0px))",
      }}
    >
      {pill}
    </div>
  );
};

/* ───────── Custom monoline glyphs (1.5px) ───────── */

const TrophyGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path
      d="M8 4h8v4.5a4 4 0 0 1-8 0V4Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M16 5.5h2.5A1.5 1.5 0 0 1 20 7c0 2.2-1.8 4-4 4M8 5.5H5.5A1.5 1.5 0 0 0 4 7c0 2.2 1.8 4 4 4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M10 13.5v2.2c0 .9-.4 1.4-1 1.8-.7.4-1 .9-1 1.6V20h8v-.9c0-.7-.3-1.2-1-1.6-.6-.4-1-.9-1-1.8v-2.2"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlaneGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path
      d="M3.5 13.5 21 6l-3 9.5-6.5 1.2-2 4-1.6-.6-.2-3.4-4.2-1.6Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="m13 12 4-3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export default WorldCupModeSwitcher;