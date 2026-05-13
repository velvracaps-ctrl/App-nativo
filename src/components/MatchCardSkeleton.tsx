import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const MatchCardSkeleton = () => {
  return (
    <Card className="overflow-hidden">
      <div className="p-6 space-y-4">
        {/* Header with league and favorite */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>

        {/* Teams and logos */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-12 w-12 rounded-full mx-auto" />
            <Skeleton className="h-4 w-24 mx-auto" />
          </div>
          
          <Skeleton className="h-8 w-16" />
          
          <div className="flex-1 space-y-2">
            <Skeleton className="h-12 w-12 rounded-full mx-auto" />
            <Skeleton className="h-4 w-24 mx-auto" />
          </div>
        </div>

        {/* Prediction */}
        <div className="space-y-2 pt-4 border-t">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-3 w-48" />
        </div>
      </div>
    </Card>
  );
};
