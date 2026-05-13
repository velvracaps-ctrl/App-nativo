import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { LockIcon } from "@/components/icons";
import { useSubscription } from "@/hooks/useSubscription";

interface PredictionBadgeProps {
  probability: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  isPremium?: boolean;
}

export const PredictionBadge = ({
  probability,
  label,
  size = "md",
  isPremium = false,
}: PredictionBadgeProps) => {
  const { subscriptionStatus } = useSubscription();
  const hasAccess = !isPremium || subscriptionStatus.subscribed;

  const getColorClass = () => {
    if (probability >= 70) return "bg-primary text-primary-foreground glow-neon";
    if (probability >= 50)
      return "bg-secondary text-secondary-foreground glow-purple";
    return "bg-accent text-accent-foreground glow-orange";
  };

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-2",
  };

  if (isPremium && !hasAccess) {
    return (
      <div className="relative inline-flex">
        <Badge
          className={cn(
            "font-bold transition-all duration-300 bg-muted/50 text-muted-foreground blur-sm",
            sizeClasses[size]
          )}
        >
          ??%
        </Badge>
        <LockIcon size={12} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" />
      </div>
    );
  }

  return (
    <Badge
      className={cn(
        "font-bold transition-all duration-300",
        getColorClass(),
        sizeClasses[size]
      )}
    >
      {label && <span className="mr-1">{label}</span>}
      {probability}%
    </Badge>
  );
};