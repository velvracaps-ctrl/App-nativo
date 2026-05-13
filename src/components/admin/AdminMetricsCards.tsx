import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UsersIcon, DollarIcon, TrendUpIcon, TargetIcon } from "@/components/icons";

interface AdminMetrics {
  activeUsers: number;
  subscriptions: {
    free: number;
    premium: number;
    elite: number;
  };
  conversionRate: number;
  mrr: string;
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

interface AdminMetricsCardsProps {
  metrics: AdminMetrics;
  loading: boolean;
}

export const AdminMetricsCards = ({ metrics, loading }: AdminMetricsCardsProps) => {
  return (
    <div className="grid md:grid-cols-4 gap-4 mb-8">
      <Card className="p-6 border-primary/30 hover:shadow-[0_0_20px_hsl(var(--neon-green)/0.2)] transition-all">
        <div className="flex items-center justify-between mb-2">
          <UsersIcon size={32} className="text-primary" />
          {metrics.matchStats.live > 0 && (
            <Badge className="bg-red-500/20 text-red-400 animate-pulse">
              {metrics.matchStats.live} LIVE
            </Badge>
          )}
        </div>
        {loading ? (
          <Skeleton className="h-8 w-24 mb-1" />
        ) : (
          <div className="text-3xl font-bold text-primary mb-1">
            {metrics.activeUsers.toLocaleString()}
          </div>
        )}
        <div className="text-sm text-muted-foreground">Usuários Cadastrados</div>
      </Card>

      <Card className="p-6 border-accent/30 hover:shadow-[0_0_20px_hsl(var(--electric-orange)/0.2)] transition-all">
        <div className="flex items-center justify-between mb-2">
          <DollarIcon size={32} className="text-accent" />
        </div>
        {loading ? (
          <Skeleton className="h-8 w-32 mb-1" />
        ) : (
          <div className="text-3xl font-bold text-accent mb-1">
            {metrics.mrr}
          </div>
        )}
        <div className="text-sm text-muted-foreground">MRR Estimado</div>
      </Card>

      <Card className="p-6 border-secondary/30 hover:shadow-[0_0_20px_hsl(var(--deep-purple)/0.2)] transition-all">
        <div className="flex items-center justify-between mb-2">
          <TrendUpIcon size={32} className="text-secondary" />
        </div>
        {loading ? (
          <Skeleton className="h-8 w-20 mb-1" />
        ) : (
          <div className="text-3xl font-bold text-secondary mb-1">
            {metrics.conversionRate}%
          </div>
        )}
        <div className="text-sm text-muted-foreground">Taxa Conversão</div>
      </Card>

      <Card className="p-6 border-primary/30 hover:shadow-[0_0_20px_hsl(var(--neon-green)/0.2)] transition-all">
        <div className="flex items-center justify-between mb-2">
          <TargetIcon size={32} className="text-primary" />
        </div>
        {loading ? (
          <Skeleton className="h-8 w-16 mb-1" />
        ) : (
          <div className="text-3xl font-bold text-primary mb-1">
            {metrics.subscriptions.premium + metrics.subscriptions.elite}
          </div>
        )}
        <div className="text-sm text-muted-foreground">Assinaturas Pagas</div>
      </Card>
    </div>
  );
};
