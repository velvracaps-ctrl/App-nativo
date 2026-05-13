import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { 
  ChartBarsIcon, 
  RefreshIcon, 
  AccuracyTargetIcon,
  ServerIcon,
  ShieldIcon,
  TrendUpIcon,
  AlertIcon,
  CheckCircleIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";

interface AgentStat {
  agent_type: string;
  total_analyses: number;
  unique_matches: number;
  avg_probability: number;
  high_confidence: number;
  high_risk: number;
}

interface QualityDistribution {
  elite: number;     // >=80
  forte: number;     // 65-79
  bom: number;       // 50-64
  evitar: number;    // <50
  positive_ev: number;
  picks_of_day: number;
  total: number;
  avg_quality: number;
  avg_ev: number;
}

const AGENT_LABELS: Record<string, { name: string; weight: string; color: string; icon: any }> = {
  statistical_agent: { name: "Estatística", weight: "35%", color: "bg-primary/10 text-primary border-primary/20", icon: ChartBarsIcon },
  context_agent: { name: "Contexto", weight: "20%", color: "bg-accent/10 text-accent-foreground border-accent/30", icon: ShieldIcon },
  market_agent: { name: "Mercado", weight: "25%", color: "bg-secondary/20 text-secondary-foreground border-secondary/30", icon: TrendUpIcon },
  risk_agent: { name: "Risco", weight: "-10%", color: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertIcon },
  final_judge_agent: { name: "Juiz Final", weight: "Consenso", color: "bg-primary/15 text-primary border-primary/30", icon: CheckCircleIcon },
};

export const AdminMultiAgentMonitor = () => {
  const [agentStats, setAgentStats] = useState<AgentStat[]>([]);
  const [quality, setQuality] = useState<QualityDistribution | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchData = async () => {
    setLoading(true);
    try {
      const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const [agentsResult, predictionsResult] = await Promise.all([
        supabase
          .from('ai_agent_analysis')
          .select('agent_type, match_id, estimated_probability, confidence_level, risk_level')
          .gte('created_at', since),
        supabase
          .from('predictions')
          .select('quality_score, expected_value, is_pick_of_day, confidence_level, risk_level')
          .gte('created_at', since),
      ]);

      // Aggregate agent stats
      const agentMap = new Map<string, { count: number; matches: Set<string>; probSum: number; highConf: number; highRisk: number }>();
      (agentsResult.data || []).forEach((a) => {
        const existing = agentMap.get(a.agent_type) || { count: 0, matches: new Set(), probSum: 0, highConf: 0, highRisk: 0 };
        existing.count += 1;
        existing.matches.add(a.match_id);
        existing.probSum += Number(a.estimated_probability || 0);
        if (a.confidence_level?.toLowerCase().startsWith('alta')) existing.highConf += 1;
        if (a.risk_level?.toLowerCase() === 'alto') existing.highRisk += 1;
        agentMap.set(a.agent_type, existing);
      });

      const stats: AgentStat[] = Array.from(agentMap.entries())
        .map(([agent_type, data]) => ({
          agent_type,
          total_analyses: data.count,
          unique_matches: data.matches.size,
          avg_probability: data.count > 0 ? data.probSum / data.count : 0,
          high_confidence: data.highConf,
          high_risk: data.highRisk,
        }))
        .sort((a, b) => {
          const order = ['statistical_agent', 'context_agent', 'market_agent', 'risk_agent', 'final_judge_agent'];
          return order.indexOf(a.agent_type) - order.indexOf(b.agent_type);
        });

      setAgentStats(stats);

      // Quality distribution
      const preds = predictionsResult.data || [];
      const valid = preds.filter(p => p.quality_score != null);
      const validEv = preds.filter(p => p.expected_value != null);

      const dist: QualityDistribution = {
        elite: preds.filter(p => (p.quality_score || 0) >= 80).length,
        forte: preds.filter(p => (p.quality_score || 0) >= 65 && (p.quality_score || 0) < 80).length,
        bom: preds.filter(p => (p.quality_score || 0) >= 50 && (p.quality_score || 0) < 65).length,
        evitar: preds.filter(p => (p.quality_score || 0) < 50 && p.quality_score != null).length,
        positive_ev: preds.filter(p => (p.expected_value || 0) > 0).length,
        picks_of_day: preds.filter(p => p.is_pick_of_day === true).length,
        total: preds.length,
        avg_quality: valid.length > 0 ? valid.reduce((sum, p) => sum + Number(p.quality_score), 0) / valid.length : 0,
        avg_ev: validEv.length > 0 ? validEv.reduce((sum, p) => sum + Number(p.expected_value), 0) / validEv.length : 0,
      };

      setQuality(dist);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching multi-agent data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="p-6 mb-8 border-border bg-card/60 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <ServerIcon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Sistema Multiagente IA</h2>
            <p className="text-xs text-muted-foreground">
              Painel de 5 especialistas — últimos 7 dias • atualizado {lastUpdate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
          <RefreshIcon className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
          Atualizar
        </Button>
      </div>

      {/* Quality Distribution Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : quality && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="p-4 rounded-xl border border-primary/20 bg-primary/5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground uppercase">Elite</span>
                <Badge variant="outline" className="text-[9px] h-5 border-primary/30 text-primary">≥80</Badge>
              </div>
              <p className="text-2xl font-bold text-primary">{quality.elite}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Quality Score Elite</p>
            </div>
            <div className="p-4 rounded-xl border border-secondary/30 bg-secondary/10">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground uppercase">Forte</span>
                <Badge variant="outline" className="text-[9px] h-5 border-secondary/40 text-secondary-foreground">65-79</Badge>
              </div>
              <p className="text-2xl font-bold text-secondary-foreground">{quality.forte}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Recomendados</p>
            </div>
            <div className="p-4 rounded-xl border border-accent/30 bg-accent/10">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground uppercase">EV+</span>
                <TrendUpIcon size={12} className="text-accent-foreground" />
              </div>
              <p className="text-2xl font-bold text-accent-foreground">{quality.positive_ev}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Valor esperado positivo</p>
            </div>
            <div className="p-4 rounded-xl border border-primary/20 bg-primary/5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground uppercase">Pick do Dia</span>
                <CheckCircleIcon size={12} className="text-primary" />
              </div>
              <p className="text-2xl font-bold text-primary">{quality.picks_of_day}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Aprovados nos filtros</p>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 p-4 rounded-xl bg-muted/30 border border-border/40">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Analisado</p>
              <p className="text-lg font-bold mt-1">{quality.total.toLocaleString('pt-BR')}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">QS Médio</p>
              <p className="text-lg font-bold mt-1">{quality.avg_quality.toFixed(1)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">EV Médio</p>
              <p className={cn(
                "text-lg font-bold mt-1",
                quality.avg_ev > 0 ? "text-primary" : "text-muted-foreground"
              )}>
                {quality.avg_ev > 0 ? '+' : ''}{(quality.avg_ev * 100).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Rejeitados</p>
              <p className="text-lg font-bold mt-1 text-destructive">{quality.evitar}</p>
            </div>
          </div>
        </>
      )}

      {/* Agents Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">Agentes Especialistas</h3>
        
        {loading ? (
          <div className="space-y-2">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16" />)}
          </div>
        ) : agentStats.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground border border-dashed border-border rounded-lg">
            <AccuracyTargetIcon size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma análise multiagente nos últimos 7 dias.</p>
            <p className="text-xs mt-1">Execute o orquestrador para gerar análises.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
            {agentStats.map((agent) => {
              const meta = AGENT_LABELS[agent.agent_type] || { 
                name: agent.agent_type, 
                weight: '—', 
                color: 'bg-muted text-muted-foreground border-border', 
                icon: ServerIcon 
              };
              const Icon = meta.icon;
              const confPct = agent.total_analyses > 0 ? (agent.high_confidence / agent.total_analyses) * 100 : 0;
              const riskPct = agent.total_analyses > 0 ? (agent.high_risk / agent.total_analyses) * 100 : 0;

              return (
                <div 
                  key={agent.agent_type} 
                  className={cn("p-3 rounded-xl border transition-all hover:scale-[1.02]", meta.color)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <Icon size={14} />
                      <span className="text-xs font-bold uppercase tracking-wide">{meta.name}</span>
                    </div>
                    <Badge variant="outline" className="text-[9px] h-4 px-1 border-current/30">{meta.weight}</Badge>
                  </div>
                  
                  <p className="text-2xl font-bold leading-none">{agent.total_analyses}</p>
                  <p className="text-[10px] opacity-70 mt-0.5">análises • {agent.unique_matches} jogos</p>
                  
                  <div className="mt-3 pt-2 border-t border-current/10 space-y-1">
                    <div>
                      <div className="flex justify-between text-[10px] mb-0.5">
                        <span className="opacity-70">Prob. média</span>
                        <span className="font-semibold">{(agent.avg_probability * 100).toFixed(0)}%</span>
                      </div>
                      <div className="h-1 bg-current/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-current/60 rounded-full transition-all"
                          style={{ width: `${Math.min(100, agent.avg_probability * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] pt-1">
                      <span className="opacity-70">Alta conf.</span>
                      <span className="font-semibold">{confPct.toFixed(0)}%</span>
                    </div>
                    {agent.agent_type === 'risk_agent' && (
                      <div className="flex justify-between text-[10px]">
                        <span className="opacity-70">Risco alto</span>
                        <span className="font-semibold">{riskPct.toFixed(0)}%</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Formula reminder */}
      <div className="mt-6 p-3 rounded-lg bg-muted/20 border border-border/40">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Fórmula do Quality Score</p>
        <code className="text-xs font-mono text-foreground/80 block">
          QS = (Estatística × 0.35) + (Contexto × 0.20) + (Mercado × 0.25) + (Confiança × 0.10) − (Risco × 0.10)
        </code>
      </div>
    </Card>
  );
};
