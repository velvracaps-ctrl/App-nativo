import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ServerIcon,
  DatabaseIcon,
  RefreshIcon,
  CheckCircleIcon,
  AlertIcon,
  ClockIcon,
  ZapIcon,
} from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

// Custom Globe Icon
const GlobeIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
    <ellipse cx="12" cy="12" rx="4" ry="9" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M3 12H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M4.5 7H19.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    <path d="M4.5 17H19.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
  </svg>
);

interface SystemMetrics {
  database: {
    matches: number;
    predictions: number;
    users: number;
    virtualBets: number;
  };
  lastSync: string | null;
  edgeFunctions: {
    name: string;
    status: 'ok' | 'error' | 'unknown';
    lastRun?: string;
  }[];
}

const EDGE_FUNCTIONS = [
  'fetch-matches',
  'generate-predictions',
  'auto-analyze-matches',
  'validate-predictions',
  'orchestrator',
];

const AdminSystemStatus = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [testingFunction, setTestingFunction] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch database counts
      const [matchesResult, predictionsResult, usersResult, betsResult, lastMatchResult] = await Promise.all([
        supabase.from('matches').select('id', { count: 'exact', head: true }),
        supabase.from('predictions').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('virtual_bets').select('id', { count: 'exact', head: true }),
        supabase.from('matches').select('updated_at').order('updated_at', { ascending: false }).limit(1),
      ]);

      const lastSync = lastMatchResult.data?.[0]?.updated_at || null;

      setMetrics({
        database: {
          matches: matchesResult.count || 0,
          predictions: predictionsResult.count || 0,
          users: usersResult.count || 0,
          virtualBets: betsResult.count || 0,
        },
        lastSync,
        edgeFunctions: EDGE_FUNCTIONS.map(name => ({
          name,
          status: 'unknown' as const,
        })),
      });
    } catch (error) {
      console.error('Error fetching system metrics:', error);
      toast.error('Erro ao carregar métricas do sistema');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  const testEdgeFunction = async (functionName: string) => {
    setTestingFunction(functionName);
    try {
      const startTime = Date.now();
      
      // Just invoke with a health check (no actual processing)
      const { error } = await supabase.functions.invoke(functionName, {
        body: { healthCheck: true }
      });

      const duration = Date.now() - startTime;

      if (error) {
        toast.error(`${functionName}: Erro - ${error.message}`);
        setMetrics(prev => prev ? {
          ...prev,
          edgeFunctions: prev.edgeFunctions.map(f => 
            f.name === functionName ? { ...f, status: 'error' as const } : f
          )
        } : null);
      } else {
        toast.success(`${functionName}: OK (${duration}ms)`);
        setMetrics(prev => prev ? {
          ...prev,
          edgeFunctions: prev.edgeFunctions.map(f => 
            f.name === functionName ? { ...f, status: 'ok' as const, lastRun: new Date().toISOString() } : f
          )
        } : null);
      }
    } catch (error) {
      console.error(`Error testing ${functionName}:`, error);
      toast.error(`${functionName}: Falhou`);
    } finally {
      setTestingFunction(null);
    }
  };

  const testAllFunctions = async () => {
    for (const func of EDGE_FUNCTIONS) {
      await testEdgeFunction(func);
    }
  };

  const getStatusIcon = (status: 'ok' | 'error' | 'unknown') => {
    switch (status) {
      case 'ok':
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertIcon className="h-4 w-4 text-red-500" />;
      default:
        return <ClockIcon className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card className="p-6 border-border">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ServerIcon className="h-5 w-5 text-primary" />
          Status do Sistema
        </h2>
        <Button variant="outline" size="sm" onClick={fetchMetrics} disabled={loading}>
          <RefreshIcon className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      {/* Database Stats */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
          <DatabaseIcon className="h-4 w-4" />
          Banco de Dados
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold">{metrics?.database.matches.toLocaleString() || '-'}</div>
            <div className="text-xs text-muted-foreground">Partidas</div>
          </div>
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold">{metrics?.database.predictions.toLocaleString() || '-'}</div>
            <div className="text-xs text-muted-foreground">Predições</div>
          </div>
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold">{metrics?.database.users.toLocaleString() || '-'}</div>
            <div className="text-xs text-muted-foreground">Usuários</div>
          </div>
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold">{metrics?.database.virtualBets.toLocaleString() || '-'}</div>
            <div className="text-xs text-muted-foreground">Simulações</div>
          </div>
        </div>
      </div>

      {/* Last Sync */}
      <div className="mb-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GlobeIcon className="h-5 w-5 text-primary" />
            <span className="font-medium">Última Sincronização</span>
          </div>
          <Badge variant="outline">
            {metrics?.lastSync 
              ? formatDistanceToNow(new Date(metrics.lastSync), { addSuffix: true, locale: ptBR })
              : 'Nunca'
            }
          </Badge>
        </div>
      </div>

      {/* Edge Functions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <ZapIcon className="h-4 w-4" />
            Edge Functions
          </h3>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={testAllFunctions}
            disabled={!!testingFunction}
          >
            Testar Todas
          </Button>
        </div>
        <div className="space-y-2">
          {metrics?.edgeFunctions.map((func) => (
            <div 
              key={func.name}
              className="flex items-center justify-between p-3 bg-muted/20 rounded-lg"
            >
              <div className="flex items-center gap-3">
                {getStatusIcon(func.status)}
                <span className="font-mono text-sm">{func.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {func.lastRun && (
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(func.lastRun), { addSuffix: true, locale: ptBR })}
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => testEdgeFunction(func.name)}
                  disabled={testingFunction === func.name}
                >
                  {testingFunction === func.name ? (
                    <RefreshIcon className="h-3 w-3 animate-spin" />
                  ) : (
                    'Testar'
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default AdminSystemStatus;