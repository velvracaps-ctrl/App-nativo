import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { WorldCupPageShell } from "@/components/worldcup/WorldCupPageShell";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { WCLabIcon } from "@/components/icons/WCLabIcon";

type Agent = {
  id: string;
  slug: string;
  name: string;
  role: string;
  description: string | null;
  is_active: boolean;
  weight: number;
  current_score: number;
  total_runs: number;
  total_hits: number;
  total_misses: number;
};

type AgentOutput = {
  id: string;
  agent_slug: string;
  insight: string | null;
  confidence: number | null;
  created_at: string;
  output: any;
};

type PerfRow = {
  agent_slug: string;
  period: string;
  total_runs: number;
  hits: number;
  misses: number;
  accuracy: number | null;
  avg_confidence: number | null;
  impact_score: number | null;
};

export default function WCLabPage() {
  const { isAdmin } = useSubscription();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [outputs, setOutputs] = useState<AgentOutput[]>([]);
  const [performance, setPerformance] = useState<PerfRow[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [matchId, setMatchId] = useState("");
  const [ctxJson, setCtxJson] = useState(
    JSON.stringify(
      {
        home_team: "Brasil",
        away_team: "Argentina",
        stage: "Quartas de final",
        venue: "MetLife Stadium",
        kickoff: "2026-07-04T20:00Z",
      },
      null,
      2,
    ),
  );
  const [running, setRunning] = useState(false);
  const [consensus, setConsensus] = useState<any>(null);

  // Carrega agentes
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("wc2026_agents")
        .select("*")
        .order("name");
      if (!error && data) setAgents(data as Agent[]);
      setLoadingAgents(false);
    })();
  }, []);

  // Carrega performance (últimos snapshots)
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("wc2026_ai_performance")
        .select("agent_slug, period, total_runs, hits, misses, accuracy, avg_confidence, impact_score")
        .order("created_at", { ascending: false })
        .limit(50);
      if (data) setPerformance(data as PerfRow[]);
    })();
  }, []);

  const activeCount = useMemo(() => agents.filter((a) => a.is_active).length, [agents]);

  const handleToggle = async (agent: Agent, next: boolean) => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem alterar agentes.");
      return;
    }
    const prev = agent.is_active;
    setAgents((arr) =>
      arr.map((a) => (a.id === agent.id ? { ...a, is_active: next } : a)),
    );
    const { error } = await supabase
      .from("wc2026_agents")
      .update({ is_active: next })
      .eq("id", agent.id);
    if (error) {
      setAgents((arr) =>
        arr.map((a) => (a.id === agent.id ? { ...a, is_active: prev } : a)),
      );
      toast.error("Falha ao atualizar agente");
    } else {
      toast.success(`${agent.name} ${next ? "ativado" : "desativado"}`);
    }
  };

  const runAgents = async () => {
    let ctx: any;
    try {
      ctx = JSON.parse(ctxJson);
    } catch {
      toast.error("Contexto JSON inválido");
      return;
    }
    setRunning(true);
    setOutputs([]);
    setConsensus(null);
    try {
      const { data, error } = await supabase.functions.invoke("run-worldcup-agents", {
        body: { match_id: matchId || null, match_context: ctx },
      });
      if (error) throw error;
      toast.success(`${data?.ran ?? 0} agentes executaram`);

      // recarrega outputs deste match
      if (matchId) {
        const { data: outs } = await supabase
          .from("wc2026_agent_outputs")
          .select("id, agent_slug, insight, confidence, created_at, output")
          .eq("match_id", matchId)
          .order("created_at", { ascending: false })
          .limit(30);
        if (outs) setOutputs(outs as AgentOutput[]);
      } else {
        setOutputs(
          (data?.results || []).map((r: any, i: number) => ({
            id: String(i),
            agent_slug: r.agent,
            insight: r.insight,
            confidence: r.confidence,
            created_at: new Date().toISOString(),
            output: {},
          })),
        );
      }
    } catch (e: any) {
      toast.error(e?.message || "Falha ao executar agentes");
    } finally {
      setRunning(false);
    }
  };

  const runConsensus = async () => {
    if (!matchId) {
      toast.error("Informe um match_id (UUID) para consenso");
      return;
    }
    let ctx: any = {};
    try {
      ctx = JSON.parse(ctxJson);
    } catch {}
    setRunning(true);
    try {
      const { data, error } = await supabase.functions.invoke("run-worldcup-consensus", {
        body: { match_id: matchId, match_context: ctx },
      });
      if (error) throw error;
      setConsensus(data?.consensus);
      toast.success("Consenso gerado");
    } catch (e: any) {
      toast.error(e?.message || "Falha ao gerar consenso");
    } finally {
      setRunning(false);
    }
  };

  return (
    <WorldCupPageShell
      title="Laboratório de IA"
      subtitle={`${activeCount} agentes ativos · Modo Copa 2026`}
    >
      <div className="space-y-6">
        {/* Hero */}
        <Card className="relative overflow-hidden border-border/50 bg-gradient-to-br from-primary/10 via-card to-card p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary/15 p-2 text-primary">
              <WCLabIcon size={28} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-foreground">
                Central de Inteligência Esportiva
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-foreground/70">
                15 agentes especializados analisam cada jogo da Copa do Mundo 2026.
                Uma IA central de consenso resume tudo em linguagem humana.
              </p>
            </div>
          </div>
        </Card>

        <Tabs defaultValue="agents" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="agents">Agentes</TabsTrigger>
            <TabsTrigger value="analysis">Análise</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          {/* AGENTES */}
          <TabsContent value="agents" className="space-y-3 pt-3">
            {loadingAgents ? (
              <p className="text-xs text-muted-foreground">Carregando agentes…</p>
            ) : (
              agents.map((a) => (
                <Card
                  key={a.id}
                  className="flex items-start gap-3 border-border/50 bg-card/60 p-4"
                >
                  <div className="mt-0.5 rounded-lg bg-primary/10 p-2 text-primary">
                    <WCLabIcon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-foreground">
                        {a.name}
                      </h3>
                      {a.is_active ? (
                        <Badge variant="secondary" className="text-[10px]">ativo</Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px]">pausado</Badge>
                      )}
                    </div>
                    {a.description && (
                      <p className="mt-1 text-[11px] leading-relaxed text-foreground/70">
                        {a.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                      <span>runs {a.total_runs}</span>
                      <span>acertos {a.total_hits}</span>
                      <span>erros {a.total_misses}</span>
                      <span>peso {Number(a.weight).toFixed(2)}</span>
                    </div>
                  </div>
                  <Switch
                    checked={a.is_active}
                    onCheckedChange={(v) => handleToggle(a, v)}
                    disabled={!isAdmin}
                    aria-label={`Ativar ${a.name}`}
                  />
                </Card>
              ))
            )}
          </TabsContent>

          {/* ANÁLISE */}
          <TabsContent value="analysis" className="space-y-3 pt-3">
            <Card className="space-y-3 border-border/50 bg-card/60 p-4">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-foreground/80">
                  match_id (UUID, opcional)
                </label>
                <Input
                  value={matchId}
                  onChange={(e) => setMatchId(e.target.value)}
                  placeholder="ex: 0d8a... (deixe vazio para teste)"
                  className="text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-foreground/80">
                  Contexto do jogo (JSON)
                </label>
                <Textarea
                  value={ctxJson}
                  onChange={(e) => setCtxJson(e.target.value)}
                  rows={8}
                  className="font-mono text-[11px]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={runAgents} disabled={running} size="sm">
                  {running ? "Executando…" : "Rodar agentes"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={runConsensus}
                  disabled={running || !matchId}
                  size="sm"
                >
                  Gerar consenso
                </Button>
              </div>
            </Card>

            {consensus && (
              <Card className="space-y-2 border-primary/30 bg-primary/5 p-4">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px]">
                    CONSENSO
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    score {Number(consensus.final_score ?? 0).toFixed(0)} ·
                    confiança {(Number(consensus.confidence ?? 0) * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-foreground">
                  {consensus.human_summary}
                </p>
                {Array.isArray(consensus.key_signals) && consensus.key_signals.length > 0 && (
                  <ul className="list-disc pl-4 text-[11px] text-foreground/70">
                    {consensus.key_signals.map((s: string, i: number) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                )}
              </Card>
            )}

            {outputs.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-foreground/80">
                  Saídas dos agentes
                </h4>
                {outputs.map((o) => (
                  <Card key={o.id} className="border-border/50 bg-card/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                        {o.agent_slug}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        conf {(Number(o.confidence ?? 0) * 100).toFixed(0)}%
                      </span>
                    </div>
                    {o.insight && (
                      <p className="mt-1 text-[11px] leading-relaxed text-foreground/80">
                        {o.insight}
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* PERFORMANCE */}
          <TabsContent value="performance" className="space-y-3 pt-3">
            {!isAdmin ? (
              <Card className="border-border/50 bg-card/60 p-4">
                <p className="text-xs text-foreground/70">
                  O dashboard detalhado de performance é exclusivo para administradores.
                  Você pode acompanhar resumos públicos abaixo.
                </p>
              </Card>
            ) : null}

            {performance.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Sem snapshots ainda. Rode <code>run-worldcup-performance</code> para
                gerar.
              </p>
            ) : (
              performance.map((p, i) => (
                <Card key={i} className="border-border/50 bg-card/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                      {p.agent_slug}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {p.period}
                    </Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-foreground/70">
                    <span>runs {p.total_runs}</span>
                    <span>acertos {p.hits}</span>
                    <span>erros {p.misses}</span>
                    <span>
                      acurácia{" "}
                      {p.accuracy != null
                        ? `${(p.accuracy * 100).toFixed(0)}%`
                        : "—"}
                    </span>
                    <span>
                      conf média{" "}
                      {p.avg_confidence != null
                        ? `${(p.avg_confidence * 100).toFixed(0)}%`
                        : "—"}
                    </span>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </WorldCupPageShell>
  );
}