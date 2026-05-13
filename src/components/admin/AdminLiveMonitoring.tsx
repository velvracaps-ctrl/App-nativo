import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { ActivityLineIcon, ClockIcon, WifiIcon, WifiOffIcon, UsersIcon, AccuracyTargetIcon, ZapIcon } from "@/components/icons";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface AdminMetrics {
  matchStats: {
    live: number;
    upcoming: number;
    total: number;
    finished: number;
  };
  recentActivity: {
    newUsersToday: number;
    betsToday: number;
    predictionsToday: number;
  };
}

interface AdminLiveMonitoringProps {
  metrics: AdminMetrics;
  autoRefresh: boolean;
  setAutoRefresh: (value: boolean) => void;
  lastUpdate: Date;
  countdown: number;
}

export const AdminLiveMonitoring = ({
  metrics,
  autoRefresh,
  setAutoRefresh,
  lastUpdate,
  countdown,
}: AdminLiveMonitoringProps) => {
  return (
    <Card className="p-6 mb-8 border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="relative">
            <ActivityLineIcon className="h-6 w-6 text-primary" />
            {autoRefresh && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              Monitoramento ao Vivo
              {autoRefresh ? (
                <WifiIcon className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOffIcon className="h-4 w-4 text-muted-foreground" />
              )}
            </h2>
            <p className="text-sm text-muted-foreground">
              Última atualização: {formatDistanceToNow(lastUpdate, { addSuffix: true, locale: ptBR })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Próxima atualização em <span className="font-mono font-bold text-primary">{countdown}s</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm">Auto-refresh</span>
            <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="p-4 bg-background/50 rounded-lg border border-red-500/30">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-xs text-muted-foreground uppercase">Ao Vivo</span>
          </div>
          <div className="text-2xl font-bold text-red-400">{metrics.matchStats.live}</div>
          <div className="text-xs text-muted-foreground">partidas</div>
        </div>

        <div className="p-4 bg-background/50 rounded-lg border border-border">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full" />
            <span className="text-xs text-muted-foreground uppercase">Agendadas</span>
          </div>
          <div className="text-2xl font-bold">{metrics.matchStats.upcoming}</div>
          <div className="text-xs text-muted-foreground">partidas</div>
        </div>

        <div className="p-4 bg-background/50 rounded-lg border border-border">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-xs text-muted-foreground uppercase">Finalizadas</span>
          </div>
          <div className="text-2xl font-bold">{metrics.matchStats.finished}</div>
          <div className="text-xs text-muted-foreground">partidas</div>
        </div>

        <div className="p-4 bg-background/50 rounded-lg border border-primary/30">
          <div className="flex items-center gap-2 mb-2">
            <UsersIcon className="w-3 h-3 text-primary" />
            <span className="text-xs text-muted-foreground uppercase">Novos Hoje</span>
          </div>
          <div className="text-2xl font-bold text-primary">+{metrics.recentActivity.newUsersToday}</div>
          <div className="text-xs text-muted-foreground">usuários</div>
        </div>

        <div className="p-4 bg-background/50 rounded-lg border border-accent/30">
          <div className="flex items-center gap-2 mb-2">
            <AccuracyTargetIcon className="w-3 h-3 text-accent" />
            <span className="text-xs text-muted-foreground uppercase">Simulações Hoje</span>
          </div>
          <div className="text-2xl font-bold text-accent">{metrics.recentActivity.betsToday}</div>
          <div className="text-xs text-muted-foreground">realizadas</div>
        </div>

        <div className="p-4 bg-background/50 rounded-lg border border-secondary/30">
          <div className="flex items-center gap-2 mb-2">
            <ZapIcon className="w-3 h-3 text-secondary" />
            <span className="text-xs text-muted-foreground uppercase">Predições Hoje</span>
          </div>
          <div className="text-2xl font-bold text-secondary">{metrics.recentActivity.predictionsToday}</div>
          <div className="text-xs text-muted-foreground">geradas</div>
        </div>
      </div>
    </Card>
  );
};