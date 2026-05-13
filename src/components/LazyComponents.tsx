import { lazy, Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

// Lazy load de componentes pesados
export const LazyAnalyticsDashboard = lazy(() =>
  import("./AnalyticsDashboard").then((module) => ({ default: module.AnalyticsDashboard }))
);

export const LazyMatchStatistics = lazy(() =>
  import("./MatchStatistics").then((module) => ({ default: module.MatchStatistics }))
);

export const LazyLiveProbabilities = lazy(() =>
  import("./LiveProbabilities").then((module) => ({ default: module.LiveProbabilities }))
);

export const LazyOddsTrendChart = lazy(() =>
  import("./OddsTrendChart").then((module) => ({ default: module.OddsTrendChart }))
);

// Componente de loading reutilizável
export const ChartSkeleton = () => (
  <Card className="p-6">
    <Skeleton className="h-6 w-48 mb-4" />
    <Skeleton className="h-64 w-full" />
  </Card>
);

export const StatsSkeleton = () => (
  <Card className="p-6">
    <Skeleton className="h-6 w-32 mb-4" />
    <div className="space-y-3">
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
    </div>
  </Card>
);

// Wrapper para lazy components com skeleton
interface LazyComponentWrapperProps {
  children: React.ReactNode;
  skeleton?: React.ReactNode;
}

export const LazyComponentWrapper = ({
  children,
  skeleton = <ChartSkeleton />,
}: LazyComponentWrapperProps) => (
  <Suspense fallback={skeleton}>{children}</Suspense>
);
