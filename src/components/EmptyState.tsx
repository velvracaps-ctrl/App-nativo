import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { ReactNode } from "react";
import { EmptyStateIllustration } from "./EmptyStateIllustration";
import { cn } from "@/lib/utils";

type IllustrationType = "no-matches" | "no-live" | "no-results" | "no-data" | "success";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  illustration?: React.ReactNode;
  illustrationType?: IllustrationType;
  variant?: "default" | "compact" | "minimal";
}

export const EmptyState = ({ 
  icon, 
  title, 
  description, 
  action, 
  illustration,
  illustrationType,
  variant = "default"
}: EmptyStateProps) => {
  const isCompact = variant === "compact";
  const isMinimal = variant === "minimal";

  return (
    <Card className={cn(
      "text-center animate-fade-in border-border/40",
      isMinimal ? "p-6 space-y-3 bg-transparent border-none shadow-none" : 
      isCompact ? "p-8 space-y-4" : "p-12 space-y-6"
    )}>
      {/* Illustration - Enhanced with animated version or fallback */}
      {illustration ? (
        illustration
      ) : illustrationType ? (
        <div className="flex justify-center">
          <EmptyStateIllustration 
            type={illustrationType} 
            size={isCompact ? "sm" : "md"}
          />
        </div>
      ) : (
        <div className="flex justify-center">
          <div className={cn(
            "rounded-full bg-gradient-to-br from-muted to-muted/50 border border-border/40",
            isCompact ? "p-4" : "p-6",
            "animate-scale-in"
          )}>
            {icon}
          </div>
        </div>
      )}
      
      {/* Text Content */}
      <div className={cn("space-y-2", isCompact && "space-y-1")}>
        <h3 className={cn(
          "font-semibold tracking-tight",
          isCompact ? "text-lg" : "text-xl"
        )}>
          {title}
        </h3>
        <p className={cn(
          "text-muted-foreground max-w-md mx-auto",
          isCompact ? "text-sm" : "text-base"
        )}>
          {description}
        </p>
      </div>
      
      {/* Action Button */}
      {action && (
        <Button 
          onClick={action.onClick} 
          variant="outline"
          size={isCompact ? "sm" : "default"}
          className={cn(
            "mt-2 border-primary/30 hover:bg-primary/5 hover:border-primary/50 text-primary",
            "transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          )}
        >
          {action.label}
        </Button>
      )}
    </Card>
  );
};
