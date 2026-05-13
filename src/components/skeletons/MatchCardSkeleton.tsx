import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MatchCardSkeletonProps {
  variant?: "default" | "compact" | "expanded";
  showPredictions?: boolean;
}

export const MatchCardSkeleton = ({ 
  variant = "default", 
  showPredictions = true 
}: MatchCardSkeletonProps) => {
  const isCompact = variant === "compact";
  const isExpanded = variant === "expanded";

  return (
    <Card className={cn(
      "animate-pulse border-border/40 overflow-hidden",
      isCompact ? "p-2" : "p-3"
    )}>
      <div className="space-y-3">
        {/* Header - Badge + League */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-12 rounded-full" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-6 w-6 rounded-full" />
        </div>

        {/* Teams */}
        <div className="flex items-center justify-between gap-3">
          {/* Home Team */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Skeleton className="h-6 w-6 rounded-full shrink-0" />
            <Skeleton className="h-4 w-24" />
          </div>
          
          {/* Score/VS */}
          <div className="flex items-center gap-2 shrink-0">
            <Skeleton className="h-6 w-6" />
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-6 w-6" />
          </div>
          
          {/* Away Team */}
          <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-6 rounded-full shrink-0" />
          </div>
        </div>

        {/* Premium Indicator */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-3 w-32" />
        </div>

        {/* Predictions */}
        {showPredictions && (
          <div className="space-y-2 pt-2 border-t border-border/40">
            {[...Array(isExpanded ? 3 : 2)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="h-4 w-10" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Expand Hint */}
        {!isExpanded && (
          <div className="flex justify-center pt-1">
            <Skeleton className="h-3 w-36" />
          </div>
        )}
      </div>
    </Card>
  );
};

export const MatchGridSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {[...Array(count)].map((_, i) => (
        <MatchCardSkeleton 
          key={i} 
          variant={i < 2 ? "expanded" : "default"}
          showPredictions={i < 4}
        />
      ))}
    </div>
  );
};
