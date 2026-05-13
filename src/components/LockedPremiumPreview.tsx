import { Card } from "@/components/ui/card";
import { LockIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { UpgradeButton } from "./UpgradeButton";

interface LockedPremiumPreviewProps {
  title: string;
  previewValue?: string;
  variant?: "card" | "inline" | "blurred";
  className?: string;
}

/**
 * Passive Premium reminder - visible but not intrusive
 * Shows locked content preview with subtle lock icon
 */
export const LockedPremiumPreview = ({
  title,
  previewValue,
  variant = "card",
  className,
}: LockedPremiumPreviewProps) => {
  // Inline variant - minimal lock indicator
  if (variant === "inline") {
    return (
      <div className={cn(
        "flex items-center gap-2 text-muted-foreground",
        className
      )}>
        <LockIcon className="h-3 w-3" strokeWidth={1.5} />
        <span className="text-xs">{title}</span>
      </div>
    );
  }

  // Blurred variant - shows blurred preview value
  if (variant === "blurred") {
    return (
      <div className={cn(
        "relative overflow-hidden rounded-lg",
        className
      )}>
        <div className="blur-sm select-none pointer-events-none p-3 bg-muted/30">
          <p className="text-sm font-medium">{previewValue || "85% • Alta confiança"}</p>
          <p className="text-xs text-muted-foreground">Análise detalhada disponível</p>
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-background/60">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <LockIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="text-xs">Premium</span>
          </div>
        </div>
      </div>
    );
  }

  // Card variant - subtle locked preview card
  return (
    <Card className={cn(
      "p-4 border-border/50 bg-muted/20",
      className
    )}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-muted">
            <LockIcon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-muted-foreground">Disponível no Premium</p>
          </div>
        </div>
        <UpgradeButton variant="ghost" size="sm" showIcon={false} className="text-xs">
          Ver mais
        </UpgradeButton>
      </div>
    </Card>
  );
};

/**
 * Subtle lock icon for premium indicators
 */
export const PremiumLockIcon = ({ className }: { className?: string }) => (
  <LockIcon 
    className={cn("h-3 w-3 text-muted-foreground", className)} 
    strokeWidth={1.5} 
  />
);

/**
 * Premium badge - small, non-intrusive indicator
 */
export const PremiumBadge = ({ className }: { className?: string }) => (
  <div className={cn(
    "inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted text-muted-foreground",
    className
  )}>
    <LockIcon className="h-2.5 w-2.5" strokeWidth={1.5} />
    <span className="text-[10px] font-medium">PRO</span>
  </div>
);
