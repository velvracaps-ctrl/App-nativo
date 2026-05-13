import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolPlaceholder } from "../ToolPlaceholder";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { ChartBarsIcon, ShieldIcon, TrendUpIcon, AlertIcon, CheckCircleIcon, SparkleIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useToolCache } from "@/hooks/useToolCache";
import { CacheNotice } from "@/components/premium/CacheNotice";

/**
 * Dashboard agregado da inteligência multi-agente — versão Elite.
 * Sumariza atividade dos 5 agentes nos últimos 7 dias + qualidade
 * das predições geradas (qualidade média, EV positivo, picks do dia).
 */

const AGENTS: Record<string, { label: string; weight: string; Icon: any; tone: string }> = {
  statistical_agent: { label: "Estatística", weight: "35%", Icon: ChartBarsIcon, tone: "text-primary" },
  context_agent: { label: "Contexto", weight: "20%", Icon: ShieldIcon, tone: "text-foreground" },
  market_agent: { label: "Mercado", weight: "25%", Icon: TrendUpIcon, tone: "text-foreground" },
  risk_agent: { label: "Risco", weight: "−10%", Icon: AlertIcon, tone: "text-destructive" },
  final_judge_agent: { label: "Juiz Final", weight: "Consenso", Icon: CheckCircleIcon, tone: "text-primary" },
};

const AGENT_ORDER = ["statistical_agent", "context_agent", "market_agent", "risk_agent", "final_judge_agent"];

interface AgentStat {
  agent_type: string;
  total: number;
  matches: number;
  avg_prob: number;
  high_conf: number;
}

interface QualityStats {
  total: number;
  elite: number;
  forte: number;
  bom: number;
  evitar: number;
  positive_ev: number;
  picks_of_day: number;
  avg_quality: number;
}

export const AgentIntelligenceDashboard = () => {
  const { data: stats, setData: setStats, savedAt, fromCache } =
    useToolCache<AgentStat[]>("agent-intelligence-stats", []);
  const { data: quality, setData: setQuality } =
    useToolCache<QualityStats | null>("agent-intelligence-quality", null);
  const [loading, setLoading] = useState(stats.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const hasCachedDataRef = useRef(stats.length > 0 || quality !== null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        if (!hasCachedDataRef.current) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }
        const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

        const [agentsRes, predsRes] = await Promise.all([
          supabase
            .from("ai_agent_analysis")
            .select("agent_type, match_id, estimated_probability, confidence_level")
            .gte("created_at", since),
          supabase
            .from("predictions")
            .select("quality_score, expected_value, is_pick_of_day")
            .gte("created_at", since),
        ]);

        if (cancelled) return;

        const agentMap = new Map<string, { count: number; matches: Set<string>; probSum: number; highConf: number }>();
        (agentsRes.data || []).forEach((a: any) => {
          const cur = agentMap.get(a.agent_type) || { count: 0, matches: new Set<string>(), probSum: 0, highConf: 0 };
          cur.count += 1;
          cur.matches.add(a.match_id);
          cur.probSum += Number(a.estimated_probability) || 0;
          if (a.confidence_level?.toLowerCase().startsWith("alta")) cur.highConf += 1;
          agentMap.set(a.agent_type, cur);
        });

        const aggStats: AgentStat[] = AGENT_ORDER
          .map((key) => {
            const d = agentMap.get(key);
            if (!d) return null;
            return {
              agent_type: key,
              total: d.count,
              matches: d.matches.size,
              avg_prob: d.count > 0 ? d.probSum / d.count : 0,
              high_conf: d.highConf,
            };
          })
          .filter(Boolean) as AgentStat[];

        const preds = predsRes.data || [];
        const valid = preds.filter((p: any) => p.quality_score != null);
        const q: QualityStats = {
          total: preds.length,
          elite: preds.filter((p: any) => (p.quality_score || 0) >= 80).length,
          forte: preds.filter((p: any) => (p.quality_score || 0) >= 65 && (p.quality_score || 0) < 80).length,
          bom: preds.filter((p: any) => (p.quality_score || 0) >= 50 && (p.quality_score || 0) < 65).length,
          evitar: preds.filter((p: any) => p.quality_score != null && (p.quality_score || 0) < 50).length,
          positive_ev: preds.filter((p: any) => (p.expected_value || 0) > 0).length,
          picks_of_day: preds.filter((p: any) => p.is_pick_of_day === true).length,
          avg_quality: valid.length > 0 ? valid.reduce((s: number, p: any) => s + (p.quality_score || 0), 0) / valid.length : 0,
        };

        setStats(aggStats);
        setQuality(q);
        hasCachedDataRef.current = true;
      } catch (error) {
        console.error("AgentIntelligenceDashboard error", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <SparkleIcon size={16} className="text-primary" />
        <h3 className="text-sm font-semibold">Inteligência Multi-Agente</h3>
        <Badge variant="outline" className="ml-auto text-[10px] border-primary/30 text-primary bg-primary/5">
          Elite • 7d
        </Badge>
      </div>
      <p className="text-[11px] text-muted-foreground -mt-2">
        Atividade dos 5 agentes especializados e qualidade das predições geradas nos últimos 7 dias.
      </p>
      <div className="space-y-2">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {refreshing && (stats.length > 0 || (quality?.total ?? 0) > 0) && (
          <p className="text-[10px] text-muted-foreground">Atualizando métricas em segundo plano...</p>
        )}
      </div>

      {loading ? (
        <ToolPlaceholder rows={2} rowHeight={96} message="Carregando inteligência…" hint="Agregando agentes" />
      ) : (
        <>
          {/* Atividade por agente */}
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Atividade por agente</p>
            <div className="space-y-1.5">
              {stats.length === 0 ? (
                <p className="text-xs text-muted-foreground py-3 text-center">Sem dados de agentes nos últimos 7 dias.</p>
              ) : (
                stats.map((s) => {
                  const meta = AGENTS[s.agent_type];
                  const Icon = meta.Icon;
                  const confRate = s.total > 0 ? (s.high_conf / s.total) * 100 : 0;
                  return (
                    <div key={s.agent_type} className="p-2 rounded bg-background/40 border border-border/40">
                      <div className="flex items-center gap-2 mb-1">
                        <Icon size={12} className={meta.tone} />
                        <span className="text-[11px] font-semibold flex-1">{meta.label}</span>
                        <Badge variant="outline" className="text-[9px] h-4 px-1.5">
                          peso {meta.weight}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        <div>
                          <p className="text-[8px] text-muted-foreground">Análises</p>
                          <p className="text-[10px] font-bold tabular-nums">{s.total}</p>
                        </div>
                        <div>
                          <p className="text-[8px] text-muted-foreground">Jogos</p>
                          <p className="text-[10px] font-bold tabular-nums">{s.matches}</p>
                        </div>
                        <div>
                          <p className="text-[8px] text-muted-foreground">Prob. Média</p>
                          <p className={cn("text-[10px] font-bold tabular-nums", meta.tone)}>
                            {(s.avg_prob * 100).toFixed(0)}%
                          </p>
                        </div>
                      </div>
                      <div className="mt-1.5">
                        <div className="flex items-center justify-between text-[8px] text-muted-foreground mb-0.5">
                          <span>Alta confiança</span>
                          <span className="tabular-nums">{confRate.toFixed(0)}%</span>
                        </div>
                        <Progress value={confRate} className="h-1" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Qualidade das predições */}
          {quality && quality.total > 0 && (
            <div className="space-y-2 pt-2 border-t border-border/40">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Qualidade das predições</p>
                <Badge variant="outline" className="text-[9px] h-4 px-1.5 border-primary/30 text-primary">
                  Q méd. {quality.avg_quality.toFixed(0)}
                </Badge>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <div className="text-center p-1.5 rounded bg-primary/5 border border-primary/20">
                  <p className="text-[8px] text-muted-foreground">Elite</p>
                  <p className="text-[12px] font-bold text-primary tabular-nums">{quality.elite}</p>
                </div>
                <div className="text-center p-1.5 rounded bg-background/50 border border-border/40">
                  <p className="text-[8px] text-muted-foreground">Forte</p>
                  <p className="text-[12px] font-bold tabular-nums">{quality.forte}</p>
                </div>
                <div className="text-center p-1.5 rounded bg-background/50 border border-border/40">
                  <p className="text-[8px] text-muted-foreground">Bom</p>
                  <p className="text-[12px] font-bold tabular-nums">{quality.bom}</p>
                </div>
                <div className="text-center p-1.5 rounded bg-destructive/5 border border-destructive/20">
                  <p className="text-[8px] text-muted-foreground">Evitar</p>
                  <p className="text-[12px] font-bold text-destructive tabular-nums">{quality.evitar}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="text-center p-1.5 rounded bg-background/50 border border-border/40">
                  <p className="text-[8px] text-muted-foreground">EV positivo</p>
                  <p className="text-[12px] font-bold text-primary tabular-nums">{quality.positive_ev}</p>
                </div>
                <div className="text-center p-1.5 rounded bg-background/50 border border-border/40">
                  <p className="text-[8px] text-muted-foreground">Picks do dia</p>
                  <p className="text-[12px] font-bold tabular-nums">{quality.picks_of_day}</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
};
