import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminSystemStatsProps {
  loading: boolean;
  matchStats: {
    live: number;
    upcoming: number;
    total: number;
    finished: number;
  };
  predictionStats: {
    total: number;
    premium: number;
  };
}

export const AdminSystemStats = ({
  loading,
  matchStats,
  predictionStats,
}: AdminSystemStatsProps) => {
  return (
    <div className="grid md:grid-cols-3 gap-4 mb-8">
      <Card className="p-4 border-border">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-muted-foreground">Partidas</div>
            {loading ? (
              <Skeleton className="h-6 w-24 mt-1" />
            ) : (
              <div className="text-xl font-bold">
                {matchStats.total} total
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  ({matchStats.upcoming} agendadas)
                </span>
              </div>
            )}
          </div>
        </div>
      </Card>
      <Card className="p-4 border-border">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-muted-foreground">Predições</div>
            {loading ? (
              <Skeleton className="h-6 w-24 mt-1" />
            ) : (
              <div className="text-xl font-bold">
                {predictionStats.total} total
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  ({predictionStats.premium} premium)
                </span>
              </div>
            )}
          </div>
        </div>
      </Card>
      <Card className="p-4 border-border">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-muted-foreground">Jogos ao Vivo</div>
            {loading ? (
              <Skeleton className="h-6 w-16 mt-1" />
            ) : (
              <div className="text-xl font-bold flex items-center gap-2">
                {matchStats.live}
                {matchStats.live > 0 && (
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
