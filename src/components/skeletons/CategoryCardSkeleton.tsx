import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface CategoryCardSkeletonProps {
  variant?: "hero" | "default";
}

export const CategoryCardSkeleton = ({ variant = "default" }: CategoryCardSkeletonProps) => {
  const isHero = variant === "hero";

  if (isHero) {
    return (
      <div className="animate-pulse w-full rounded-2xl bg-card/50 border border-border/30 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Skeleton className="w-11 h-11 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-pulse rounded-xl bg-card/50 border border-border/30 p-3 min-h-[68px]">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
};

export const CompetitionTabsSkeleton = () => {
  return (
    <div className="space-y-5 px-1">
      {/* Hero Card */}
      <CategoryCardSkeleton variant="hero" />
      
      {/* Section: Principais */}
      <section className="space-y-2.5">
        <Skeleton className="h-3 w-20 px-1" />
        <div className="grid grid-cols-2 gap-2.5">
          <CategoryCardSkeleton />
          <CategoryCardSkeleton />
        </div>
      </section>
      
      {/* Section: Internacional */}
      <section className="space-y-2.5">
        <Skeleton className="h-3 w-24 px-1" />
        <div className="grid grid-cols-2 gap-2.5">
          <CategoryCardSkeleton />
          <CategoryCardSkeleton />
        </div>
      </section>
    </div>
  );
};
