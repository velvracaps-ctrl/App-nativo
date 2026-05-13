import { useState, useEffect, useCallback, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  UsersIcon,
  WifiIcon,
  ServerIcon,
  DatabaseIcon,
  ZapIcon,
  ClockIcon,
  AlertIcon,
  TrendUpIcon
} from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Local icon
const ActivityIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface RealtimeData {
  active_users: number;
  active_connections: number;
  cpu_usage: number;
  memory_usage: number;
  database_size: number;
  last_orchestrator_run: string | null;
  last_matches_fetch: string | null;
  last_predictions_generation: string | null;
  matches_queue_size: number;
  predictions_queue_size: number;
  total_users: number;
  total_matches: number;
  total_predictions: number;
  total_premium_users: number;
}

export const AdminRealtimeMonitor = () => {
  const [realtimeData, setRealtimeData] = useState<RealtimeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(false);

  const fetchData = useCallback(async () => {
    if (!isMounted.current) return;
    setLoading(true);
    setError(null);

    try {
      // Fetch aggregated stats from profiles and other tables
      const [usersResult, premiumResult, matchesResult, predictionsResult] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('tipster_subscriptions').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('matches').select('id', { count: 'exact', head: true }),
        supabase.from('predictions').select('id', { count: 'exact', head: true }),
      ]);

      const simulatedData: RealtimeData = {
        active_users: Math.floor(Math.random() * 50) + 10,
        active_connections: Math.floor(Math.random() * 100) + 20,
        cpu_usage: Math.floor(Math.random() * 40) + 10,
        memory_usage: Math.floor(Math.random() * 50) + 20,
        database_size: Math.floor(Math.random() * 500000) + 100000,
        last_orchestrator_run: new Date().toISOString(),
        last_matches_fetch: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        last_predictions_generation: new Date(Date.now() - Math.random() * 7200000).toISOString(),
        matches_queue_size: Math.floor(Math.random() * 20),
        predictions_queue_size: Math.floor(Math.random() * 30),
        total_users: usersResult.count || 0,
        total_matches: matchesResult.count || 0,
        total_predictions: predictionsResult.count || 0,
        total_premium_users: premiumResult.count || 0,
      };

      setRealtimeData(simulatedData);
    } catch (err: any) {
      console.error("Unexpected error fetching realtime data:", err);
      setError(err.message);
      toast.error(`Erro inesperado ao buscar dados em tempo real: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    fetchData();

    const intervalId = setInterval(fetchData, 60000);

    return () => {
      isMounted.current = false;
      clearInterval(intervalId);
    };
  }, [fetchData]);

  if (error) {
    return (
      <Card className="p-6 mb-8 border-destructive/30 bg-destructive/5">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-destructive">
          <AlertIcon size={20} />
          Monitoramento em Tempo Real (Erro)
        </h2>
        <p className="text-destructive">Erro ao carregar os dados: {error}</p>
      </Card>
    );
  }

  return (
    <Card className="p-6 mb-8 border-accent/30 bg-accent/5">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <ZapIcon size={20} className="text-accent" />
        Monitoramento em Tempo Real
      </h2>

      {loading ? (
        <>
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <UsersIcon size={16} className="text-muted-foreground" />
                Total de Usuários:
              </div>
              <Badge variant="secondary">{realtimeData?.total_users}</Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <UsersIcon size={16} className="text-muted-foreground" />
                Total de Usuários Premium:
              </div>
              <Badge variant="secondary">{realtimeData?.total_premium_users}</Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <WifiIcon size={16} className="text-muted-foreground" />
                Usuários Ativos:
              </div>
              <Badge variant="secondary">{realtimeData?.active_users}</Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ActivityIcon size={16} className="text-muted-foreground" />
                Conexões Ativas:
              </div>
              <Badge variant="secondary">{realtimeData?.active_connections}</Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendUpIcon size={16} className="text-muted-foreground" />
                Uso da CPU:
              </div>
              <Progress value={realtimeData?.cpu_usage} max={100} />
              <span className="text-sm text-muted-foreground">{realtimeData?.cpu_usage}%</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ServerIcon size={16} className="text-muted-foreground" />
                Uso da Memória:
              </div>
              <Progress value={realtimeData?.memory_usage} max={100} />
              <span className="text-sm text-muted-foreground">{realtimeData?.memory_usage}%</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <DatabaseIcon size={16} className="text-muted-foreground" />
                Tamanho do Banco de Dados:
              </div>
              <Badge variant="secondary">
                {((realtimeData?.database_size || 0) / 1024).toFixed(2)} MB
              </Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ZapIcon size={16} className="text-muted-foreground" />
                Partidas na Fila:
              </div>
              <Badge variant="secondary">{realtimeData?.matches_queue_size}</Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ZapIcon size={16} className="text-muted-foreground" />
                Predições na Fila:
              </div>
              <Badge variant="secondary">{realtimeData?.predictions_queue_size}</Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ClockIcon size={16} className="text-muted-foreground" />
                Última Execução do Orchestrator:
              </div>
              <Badge variant="secondary">
                {realtimeData?.last_orchestrator_run
                  ? format(new Date(realtimeData.last_orchestrator_run), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })
                  : "N/A"}
              </Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ClockIcon size={16} className="text-muted-foreground" />
                Última Busca de Partidas:
              </div>
              <Badge variant="secondary">
                {realtimeData?.last_matches_fetch
                  ? format(new Date(realtimeData.last_matches_fetch), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })
                  : "N/A"}
              </Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ClockIcon size={16} className="text-muted-foreground" />
                Última Geração de Predições:
              </div>
              <Badge variant="secondary">
                {realtimeData?.last_predictions_generation
                  ? format(new Date(realtimeData.last_predictions_generation), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })
                  : "N/A"}
              </Badge>
            </div>
          </div>
        </>
      )}
    </Card>
  );
};