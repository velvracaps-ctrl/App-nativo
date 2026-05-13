import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolPlaceholder } from "../ToolPlaceholder";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { ChartBarsIcon, ShieldIcon, TrendUpIcon, AlertIcon, CheckCircleIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { ACTIVE_STATUSES, UPCOMING_STATUSES } from "@/lib/matchStatus";
import { useToolCache } from "@/hooks/useToolCache";
import { CacheNotice } from "@/components/premium/CacheNotice";

/**
 * Painel de Consenso Multi-Agentes — vista por jogo.
 * Mostra a opinião dos 5 agentes especializados (Estatística, Contexto,
 * Mercado, Risco, Juiz Final) lado a lado para os próximos jogos.
 */

const AGENTS: Record<string, { label: string; weight: string; Icon: any; tone: string }> = {
  statistical_agent: { label: "Estatística", weight: "35%", Icon: ChartBarsIcon, tone: "text-primary" },
  context_agent: { label: "Contexto", weight: "20%", Icon: ShieldIcon, tone: "text-foreground" },
  market_agent: { label: "Mercado", weight: "25%", Icon: TrendUpIcon, tone: "text-foreground" },
  risk_agent: { label: "Risco", weight: "−10%", Icon: AlertIcon, tone: "text-destructive" },
  final_judge_agent: { label: "Juiz Final", weight: "Consenso", Icon: CheckCircleIcon, tone: "text-primary" },
};

const AGENT_ORDER = ["statistical_agent", "context_agent", "market_agent", "risk_agent", "final_judge_agent"];

interface AgentRow {
  agent_type: string;
  estimated_probability: number;
  confidence_level: string | null;
  risk_level: string | null;
  recommended_market: string | null;
  reasoning: string | null;
}

interface MatchGroup {
  match_id: string;
  home_team: string;
  away_team: string;
  league: string;
  match_date: string;
  agents: Record<string, AgentRow>;
}

export const AgentConsensusPanel = () => {
  const { data: groups, setData: setGroups, savedAt, fromCache } =
    useToolCache<MatchGroup[]>("agent-consensus", []);
  const [loading, setLoading] = useState(groups.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const hasCachedDataRef = useRef(groups.length > 0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        if (!hasCachedDataRef.current) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }
        const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

        const { data } = await (supabase
          .from("ai_agent_analysis")
          .select(
            `agent_type, estimated_probability, confidence_level, risk_level,
             recommended_market, reasoning, match_id, created_at,
             matches!inner ( id, home_team, away_team, league, match_date, status )`
          ) as any)
          .gte("created_at", since)
          .in("matches.status", [...ACTIVE_STATUSES, ...UPCOMING_STATUSES])
          .order("created_at", { ascending: false })
          .limit(400);

        if (cancelled) return;

        const map = new Map<string, MatchGroup>();
        (data || []).forEach((row: any) => {
          const m = row.matches;
          if (!map.has(m.id)) {
            map.set(m.id, {
              match_id: m.id,
              home_team: m.home_team,
              away_team: m.away_team,
              league: m.league,
              match_date: m.match_date,
              agents: {},
            });
          }
          const g = map.get(m.id)!;
          if (!g.agents[row.agent_type]) {
            g.agents[row.agent_type] = {
              agent_type: row.agent_type,
              estimated_probability: Number(row.estimated_probability) || 0,
              confidence_level: row.confidence_level,
              risk_level: row.risk_level,
              recommended_market: row.recommended_market,
              reasoning: row.reasoning,
            };
          }
        });

        const result = Array.from(map.values())
          .filter((g) => Object.keys(g.agents).length >= 3)
          .sort((a, b) => new Date(a.match_date).getTime() - new Date(b.match_date).getTime())
          .slice(0, 6);

        setGroups(result);
        hasCachedDataRef.current = true;
      } catch (error) {
        console.error("AgentConsensusPanel error", error);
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
        <ChartBarsIcon size={16} className="text-primary" />
        <h3 className="text-sm font-semibold">Painel de Especialistas</h3>
        <Badge variant="outline" className="ml-auto text-[10px] border-primary/30 text-primary bg-primary/5">
          Elite • 5 Agentes
        </Badge>
      </div>
      <p className="text-[11px] text-muted-foreground -mt-2">
        Veja como cada agente IA analisa os próximos jogos: estatística, contexto, mercado, risco e o consenso final.
      </p>
      <div className="space-y-2">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {refreshing && groups.length > 0 && (
          <p className="text-[10px] text-muted-foreground">Atualizando consenso sem interromper a visualização...</p>
        )}
      </div>

      {loading ? (
        <ToolPlaceholder rows={2} rowHeight={128} message="Construindo consenso…" hint="Consultando agentes elite" />
      ) : groups.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-6">
          Sem análises multi-agente nos próximos jogos no momento.
        </p>
      ) : (
        <div className="space-y-3">
          {groups.map((g, gi) => {
            const judge = g.agents["final_judge_agent"];
            return (
              <motion.div
                key={g.match_id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: gi * 0.05 }}
                className="p-3 rounded-lg border border-border/50 bg-muted/20"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">
                      {g.home_team} vs {g.away_team}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate">{g.league}</p>
                  </div>
                  {judge && (
                    <Badge className="bg-primary/10 text-primary border-primary/30 text-[10px] shrink-0">
                      Consenso {(judge.estimated_probability * 100).toFixed(0)}%
                    </Badge>
                  )}
                </div>

                {/* Grid 5 agentes */}
                <div className="grid grid-cols-5 gap-1.5 mb-2">
                  {AGENT_ORDER.map((key) => {
                    const meta = AGENTS[key];
                    const a = g.agents[key];
                    const Icon = meta.Icon;
                    return (
                      <div
                        key={key}
                        className={cn(
                          "p-1.5 rounded text-center border",
                          a ? "bg-background/60 border-border/40" : "bg-muted/30 border-dashed border-border/30 opacity-50"
                        )}
                      >
                        <Icon size={11} className={cn("mx-auto", meta.tone)} />
                        <p className="text-[8px] text-muted-foreground mt-0.5 truncate">{meta.label}</p>
                        <p className={cn("text-[10px] font-bold tabular-nums", a ? meta.tone : "text-muted-foreground")}>
                          {a ? `${(a.estimated_probability * 100).toFixed(0)}%` : "—"}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Recomendação do juiz */}
                {judge?.recommended_market && (
                  <div className="flex items-center gap-1.5 pt-2 border-t border-border/40">
                    <CheckCircleIcon size={10} className="text-primary shrink-0" />
                    <p className="text-[10px] text-muted-foreground truncate">
                      <span className="text-foreground/80 font-medium">{judge.recommended_market}</span>
                      {judge.confidence_level && (
                        <span className="ml-1.5">• Conf. {judge.confidence_level}</span>
                      )}
                      {judge.risk_level && (
                        <span className="ml-1.5">• Risco {judge.risk_level}</span>
                      )}
                    </p>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
