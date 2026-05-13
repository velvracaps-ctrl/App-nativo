import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { useHaptics } from "@/hooks/useHaptics";
import { cn } from "@/lib/utils";

export type FloatingBadgePosition = "tl" | "tr" | "bl" | "br";
export type FloatingBadgeTone = "emerald" | "amber" | "rose" | "sky" | "violet" | "neutral";

export interface FloatingBadgeProps {
  value: ReactNode;
  label?: string;
  position?: FloatingBadgePosition;
  tone?: FloatingBadgeTone;
  pulse?: boolean;
  onClick?: () => void;
  className?: string;
  /** offset extra do canto (em px). Útil pra ficar acima da bottom nav. */
  offset?: { x?: number; y?: number };
}

const POSITION_BASE: Record<FloatingBadgePosition, string> = {
  tl: "top-0 left-0",
  tr: "top-0 right-0",
  bl: "bottom-0 left-0",
  br: "bottom-0 right-0",
};

const TONE_RING: Record<FloatingBadgeTone, string> = {
  emerald: "ring-emerald-400/40",
  amber: "ring-amber-400/40",
  rose: "ring-rose-400/40",
  sky: "ring-sky-400/40",
  violet: "ring-violet-400/40",
  neutral: "ring-border/50",
};

const TONE_PULSE: Record<FloatingBadgeTone, string> = {
  emerald: "bg-emerald-400/60",
  amber: "bg-amber-400/60",
  rose: "bg-rose-400/60",
  sky: "bg-sky-400/60",
  violet: "bg-violet-400/60",
  neutral: "bg-foreground/30",
};

export const FloatingBadge = ({
  value,
  label,
  position = "bl",
  tone = "neutral",
  pulse,
  onClick,
  className,
  offset = { x: 16, y: 96 },
}: FloatingBadgeProps) => {
  const tap = useHaptics();

  const style: React.CSSProperties = {
    margin: 0,
  };
  if (position.includes("l")) style.left = offset.x;
  if (position.includes("r")) style.right = offset.x;
  if (position.includes("t")) style.top = offset.y;
  if (position.includes("b")) style.bottom = offset.y;

  const Comp = onClick ? motion.button : motion.div;

  return (
    <Comp
      {...(onClick
        ? {
            type: "button" as const,
            onClick: () => {
              tap("light");
              onClick();
            },
            whileTap: { scale: 0.94 },
          }
        : {})}
      style={style}
      className={cn(
        "fixed z-30 select-none",
        "h-16 w-16 rounded-full",
        "bg-card/95 backdrop-blur-md",
        "border border-border/50 ring-2 ring-inset",
        TONE_RING[tone],
        "shadow-xl shadow-black/30",
        "flex flex-col items-center justify-center",
        "focus-visible:outline-none focus-visible:ring-emerald-400/70",
        POSITION_BASE[position],
        className,
      )}
    >
      {pulse && (
        <span
          className={cn(
            "absolute inset-0 rounded-full animate-ping",
            TONE_PULSE[tone],
            "opacity-60",
          )}
          aria-hidden="true"
        />
      )}
      <span className="relative text-base font-bold tabular-nums leading-none text-foreground">
        {value}
      </span>
      {label && (
        <span className="relative mt-1 text-[9px] uppercase tracking-wider font-semibold text-muted-foreground leading-none">
          {label}
        </span>
      )}
    </Comp>
  );
};

export default FloatingBadge;