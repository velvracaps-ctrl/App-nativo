import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { useHaptics } from "@/hooks/useHaptics";
import { cn } from "@/lib/utils";

export type QuickActionTone =
  | "emerald"
  | "amber"
  | "rose"
  | "sky"
  | "violet"
  | "orange"
  | "slate";

export interface QuickAction {
  id: string;
  label: string;
  icon: ReactNode;
  tone?: QuickActionTone;
  badge?: string;
  premium?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface QuickActionsGridProps {
  actions: QuickAction[];
  columns?: 2 | 3 | 4;
  title?: string;
  className?: string;
}

const TONE_RING: Record<QuickActionTone, string> = {
  emerald: "from-emerald-500/25 to-emerald-500/5 text-emerald-300",
  amber: "from-amber-500/25 to-amber-500/5 text-amber-300",
  rose: "from-rose-500/25 to-rose-500/5 text-rose-300",
  sky: "from-sky-500/25 to-sky-500/5 text-sky-300",
  violet: "from-violet-500/25 to-violet-500/5 text-violet-300",
  orange: "from-orange-500/25 to-orange-500/5 text-orange-300",
  slate: "from-slate-500/25 to-slate-500/5 text-slate-300",
};

const COLS: Record<2 | 3 | 4, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

export const QuickActionsGrid = ({
  actions,
  columns = 3,
  title,
  className,
}: QuickActionsGridProps) => {
  const tap = useHaptics();

  return (
    <div className={cn("w-full", className)}>
      {title && (
        <h3 className="text-base font-semibold mb-3 px-1">{title}</h3>
      )}
      <div className={cn("grid gap-y-4 gap-x-3", COLS[columns])}>
        {actions.map((action) => {
          const tone = action.tone ?? "emerald";
          return (
            <motion.button
              key={action.id}
              type="button"
              disabled={action.disabled}
              onClick={() => {
                if (action.disabled) return;
                tap("medium");
                action.onClick?.();
              }}
              whileTap={action.disabled ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              className={cn(
                "flex flex-col items-center gap-1.5 select-none focus-visible:outline-none",
                "focus-visible:ring-2 focus-visible:ring-primary/40 rounded-2xl",
                action.disabled && "opacity-40 cursor-not-allowed",
              )}
              aria-label={action.label}
            >
              <div className="relative">
                <div
                  className={cn(
                    "h-16 w-16 rounded-2xl flex items-center justify-center",
                    "bg-gradient-to-br border border-border/40",
                    TONE_RING[tone],
                  )}
                >
                  <span className="[&>svg]:h-7 [&>svg]:w-7" aria-hidden="true">
                    {action.icon}
                  </span>
                </div>
                {action.premium && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-gradient-to-br from-amber-400 to-amber-600 text-amber-950 shadow-md">
                    Pro
                  </span>
                )}
                {action.badge && !action.premium && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center bg-primary text-primary-foreground shadow-md">
                    {action.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-tight font-medium text-foreground/90 text-center max-w-[80px]">
                {action.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActionsGrid;