import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useHaptics } from "@/hooks/useHaptics";
import { cn } from "@/lib/utils";

export interface DualCTAButton {
  label: string;
  onClick?: () => void;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
}

export interface DualCTAProps {
  primary: DualCTAButton;
  secondary: DualCTAButton;
  sticky?: boolean;
  className?: string;
}

export const DualCTA = ({ primary, secondary, sticky, className }: DualCTAProps) => {
  const tap = useHaptics();

  const wrapper = (
    <div
      className={cn(
        "flex items-stretch gap-3",
        sticky &&
          "fixed bottom-0 inset-x-0 z-40 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-background/85 backdrop-blur-xl border-t border-border/40",
        className,
      )}
    >
      <motion.button
        type="button"
        onClick={() => {
          if (secondary.disabled || secondary.loading) return;
          tap("light");
          secondary.onClick?.();
        }}
        disabled={secondary.disabled || secondary.loading}
        whileTap={{ scale: 0.97 }}
        className={cn(
          "flex-1 h-[52px] rounded-2xl px-4 inline-flex items-center justify-center gap-2",
          "text-base font-semibold",
          "bg-muted/70 text-foreground hover:bg-muted active:bg-muted",
          "border border-border/50",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
          "transition-colors",
        )}
      >
        {secondary.loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          secondary.icon && <span className="[&>svg]:h-4 [&>svg]:w-4">{secondary.icon}</span>
        )}
        <span>{secondary.label}</span>
      </motion.button>

      <motion.button
        type="button"
        onClick={() => {
          if (primary.disabled || primary.loading) return;
          tap("medium");
          primary.onClick?.();
        }}
        disabled={primary.disabled || primary.loading}
        whileTap={{ scale: 0.97 }}
        className={cn(
          "flex-1 h-[52px] rounded-2xl px-4 inline-flex items-center justify-center gap-2",
          "text-base font-semibold tracking-tight",
          "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white",
          "shadow-lg shadow-emerald-500/30",
          "hover:brightness-110 active:brightness-95",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60",
        )}
      >
        {primary.loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          primary.icon && <span className="[&>svg]:h-4 [&>svg]:w-4">{primary.icon}</span>
        )}
        <span>{primary.label}</span>
      </motion.button>
    </div>
  );

  return wrapper;
};

export default DualCTA;