import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { supabase } from "@/integrations/supabase/client";
import { refreshTelemetry } from "@/lib/refreshTelemetry";
import { RefreshTelemetryPanel } from "@/components/premium/RefreshTelemetryPanel";
import Header from "@/components/Header";
import { PremiumPaywall } from "@/components/PremiumPaywall";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  CrownIcon,
  AccuracyTargetIcon,
  LivePulseIcon,
  TrendUpIcon,
  ZapIcon,
  SparkleIcon,
  CheckIcon,
  DollarIcon,
  ChartIcon,
  RadioIcon,
  ActivityLineIcon,
  ShieldIcon,
  SearchIcon,
  ClockIcon,
  AlertIcon,
  BrainIcon,
  UsersIcon,
  PlusIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { LIVE_STATUSES } from "@/lib/matchStatus";

import eliteBanner from "@/assets/elite-banner.png";

import {
  ValueBetRadar,
  OddsSteamAlerts,
  ConfidenceHeatmap,
  LiveMomentumScore,
  MonteCarloSimulator,
  CashOutAdvisor,
  PatternMatcher,
  XGLiveTracker,
  ConfidenceTimeline,
  InjuryImpactScore,
  WeatherFactor,
  AISmartCombos,
  KellyValueDetector,
  ComboBuilderLite,
  AgentConsensusPanel,
  AgentIntelligenceDashboard,
  ToolPlaceholder,
} from "@/components/premium";

// Lock icon — proprietary monoline (matches IntelligentFilters)
const LockIcon = ({ size = 14, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

type ToolGroup = "value" | "live" | "analysis" | "tools" | "elite";
type ToolTier = "premium" | "elite";
type ToolConfig = {
  id: string;
  name: string;
  shortLabel: string;
  summary: string;
  tier: ToolTier;
  group: ToolGroup;
  Icon: ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
};

const GROUP_LABELS: Record<ToolGroup, string> = {
  value: "Radares de valor & mercado",
  live: "Tempo real",
  analysis: "Padrões & contexto",
  tools: "Simuladores & construtores",
  elite: "Agentes IA & combos inteligentes",
};

const TOOL_CATALOGUE: ToolConfig[] = [
  { id: "value-bet-radar", name: "Value Bet Radar", shortLabel: "Value Radar", summary: "Escaneia valor, preço justo e distorções do mercado.", tier: "premium", group: "value", Icon: DollarIcon },
  { id: "confidence-heatmap", name: "Confidence Heatmap", shortLabel: "Heatmap", summary: "Mapa visual das previsões mais fortes e consistentes.", tier: "premium", group: "value", Icon: ChartIcon },
  { id: "odds-steam-alerts", name: "Odds Steam Alerts", shortLabel: "Steam Alerts", summary: "Detecta entradas com movimento agressivo de odds.", tier: "elite", group: "value", Icon: RadioIcon },
  { id: "live-momentum", name: "Live Momentum Score", shortLabel: "Momentum", summary: "Mede pressão, aceleração e domínio em tempo real.", tier: "elite", group: "live", Icon: LivePulseIcon },
  { id: "xg-live-tracker", name: "xG Live Tracker", shortLabel: "xG Tracker", summary: "Acompanha criação ofensiva e qualidade das chances ao vivo.", tier: "elite", group: "live", Icon: ActivityLineIcon },
  { id: "cash-out-advisor", name: "Cash Out Advisor", shortLabel: "Cash Out", summary: "Sugere proteção, saída parcial e gestão de risco.", tier: "premium", group: "live", Icon: ShieldIcon },
  { id: "pattern-matcher", name: "Pattern Matcher", shortLabel: "Patterns", summary: "Compara padrões históricos e cenários semelhantes.", tier: "premium", group: "analysis", Icon: SearchIcon },
  { id: "confidence-timeline", name: "Confidence Timeline", shortLabel: "Timeline", summary: "Mostra a evolução da confiança antes e durante o jogo.", tier: "elite", group: "analysis", Icon: ClockIcon },
  { id: "injury-impact", name: "Injury Impact", shortLabel: "Injury", summary: "Calcula o impacto de ausências no desempenho projetado.", tier: "premium", group: "analysis", Icon: AlertIcon },
  { id: "weather-factor", name: "Weather Factor", shortLabel: "Weather", summary: "Cruza clima e ritmo esperado para cada partida.", tier: "premium", group: "analysis", Icon: TrendUpIcon },
  { id: "monte-carlo", name: "Monte Carlo Simulator", shortLabel: "Monte Carlo", summary: "Roda milhares de cenários para validar probabilidades.", tier: "elite", group: "tools", Icon: AccuracyTargetIcon },
  { id: "kelly-value-detector", name: "Kelly Value Detector", shortLabel: "Kelly", summary: "Calcula stake e edge ideal usando Kelly Criterion.", tier: "elite", group: "tools", Icon: ZapIcon },
  { id: "combo-builder", name: "Combo Builder", shortLabel: "Combos", summary: "Monta combinações com risco e retorno balanceados.", tier: "elite", group: "tools", Icon: PlusIcon },
  { id: "agent-consensus", name: "Painel de Especialistas (5 agentes)", shortLabel: "Consensus", summary: "Compara leitura dos agentes e consenso final por jogo.", tier: "elite", group: "elite", Icon: UsersIcon },
  { id: "agent-intelligence", name: "Inteligência Multi-Agente", shortLabel: "Multi-Agente", summary: "Orquestra análise profunda entre estatística, contexto e risco.", tier: "elite", group: "elite", Icon: BrainIcon },
  { id: "ai-smart-combos", name: "Combos Inteligentes IA", shortLabel: "IA Combos", summary: "Gera combos assistidos por IA com lógica de correlação.", tier: "elite", group: "elite", Icon: SparkleIcon },
];

// System status messages that rotate
const systemStatusMessages = [
  "Modelo IA atualizado há 3 minutos",
  "Precisão semanal média: 78%",
  "Monitoramento de mercado ativo",
  "12 oportunidades analisadas hoje",
];

const PremiumBets = () => {
  const { loading: authLoading } = useAuth();
  const { isElite, isPremium, loading: subscriptionLoading } = useSubscription();
  const navigate = useNavigate();
  const [predictions, setPredictions] = useState<any[]>([]);
  const [liveMatches, setLiveMatches] = useState<any[]>([]);
  const [totalPredictions, setTotalPredictions] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeToolId, setActiveToolId] = useState(TOOL_CATALOGUE[0].id);
  const [statusIndex, setStatusIndex] = useState(0);
  const hasLoadedOnceRef = useRef(false);
  const isFetchingRef = useRef(false);
  const pendingRefreshRef = useRef(false);
  const lastFetchAtRef = useRef(0);
  const realtimeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSignatureRef = useRef<string>("");
  const refreshingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Janela mínima entre refreshes automáticos (ms)
  const MIN_REFRESH_MS = 30000;
  // Janela de coalescência para eventos de realtime em rajada (ms)
  const REALTIME_DEBOUNCE_MS = 4000;
  // Só mostra o indicador "Atualizando..." se o fetch demorar mais que isto
  const REFRESH_INDICATOR_DELAY_MS = 1200;
  const hasAccess = isPremium || isElite;
  const canUseTool = (tier: ToolTier) => isElite || tier === "premium";
  const accessReady = !authLoading && !subscriptionLoading;

  // Rotate system status messages
  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % systemStatusMessages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!accessReady || !hasAccess) {
      if (accessReady) setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchData = async (
      opts: { force?: boolean; source?: "initial" | "realtime" | "manual" } = {}
    ) => {
      if (isFetchingRef.current) {
        pendingRefreshRef.current = true;
        return;
      }

      // Throttle: ignora refresh automático muito próximo do anterior
      const sinceLast = Date.now() - lastFetchAtRef.current;
      if (!opts.force && hasLoadedOnceRef.current && sinceLast < MIN_REFRESH_MS) {
        refreshTelemetry.markSkippedThrottle();
        return;
      }

      isFetchingRef.current = true;
      refreshTelemetry.markStart(opts.source ?? "unknown");

      try {
        if (hasLoadedOnceRef.current) {
          // Indicador atrasado: só aparece se a chamada demorar de verdade,
          // evitando o "pisca toda hora" em refreshes rápidos.
          if (refreshingTimerRef.current) clearTimeout(refreshingTimerRef.current);
          refreshingTimerRef.current = setTimeout(() => {
            refreshingTimerRef.current = null;
            if (!cancelled) {
              setRefreshing(true);
              refreshTelemetry.markIndicatorShown();
            }
          }, REFRESH_INDICATOR_DELAY_MS);
        } else {
          setLoading(true);
        }

        const [predictionsRes, liveRes] = await Promise.all([
          supabase
            .from('predictions')
            .select(`
              *,
              matches!inner(
                id,
                home_team,
                away_team,
                home_score,
                away_score,
                status,
                elapsed,
                possession_home,
                possession_away,
                shots_home,
                shots_away,
                shots_on_target_home,
                shots_on_target_away,
                corners_home,
                corners_away
              )
            `)
            .or('is_filtered_out.is.null,is_filtered_out.eq.false')
            .in('category', ['recommended', 'premium', 'elite_value'])
            .order('performance_score', { ascending: false, nullsFirst: false })
            .order('created_at', { ascending: false })
            .limit(50),
          supabase
            .from('matches')
            .select('*')
            .in('status', LIVE_STATUSES)
            .order('match_date', { ascending: true }),
        ]);

        const predictionsData = predictionsRes.data;

        let nextPredictions = predictionsData ?? [];

        if (nextPredictions.length === 0) {
          const { data: fallbackPredictions } = await supabase
            .from('predictions')
            .select(`
              *,
              matches!inner(
                id,
                home_team,
                away_team,
                home_score,
                away_score,
                status,
                elapsed,
                possession_home,
                possession_away,
                shots_home,
                shots_away,
                shots_on_target_home,
                shots_on_target_away,
                corners_home,
                corners_away,
                match_date
              )
            `)
            .or('is_filtered_out.is.null,is_filtered_out.eq.false')
            .gte('probability', 0.55)
            .order('probability', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(50);

          nextPredictions = fallbackPredictions ?? [];
        }

        if (cancelled) return;

        // Evita re-renders desnecessários quando nada mudou de fato.
        const nextLive = liveRes.data ?? [];
        const signature = JSON.stringify({
          p: nextPredictions.map((p: any) => [p.id, p.probability, p.odds, p.confidence_level]),
          l: nextLive.map((m: any) => [m.id, m.status, m.elapsed, m.home_score, m.away_score]),
        });
        const changed = signature !== lastSignatureRef.current;
        if (changed) {
          lastSignatureRef.current = signature;
          setPredictions(nextPredictions);
          setTotalPredictions(nextPredictions.length);
          setLiveMatches(nextLive);
        }
        hasLoadedOnceRef.current = true;
        refreshTelemetry.markEnd(changed);
      } catch (error) {
        console.error('Error fetching data:', error);
        refreshTelemetry.markEnd(false);
      } finally {
        if (refreshingTimerRef.current) {
          clearTimeout(refreshingTimerRef.current);
          refreshingTimerRef.current = null;
        }
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
        hasLoadedOnceRef.current = true;
        lastFetchAtRef.current = Date.now();
        isFetchingRef.current = false;

        if (pendingRefreshRef.current && !cancelled) {
          pendingRefreshRef.current = false;
          void fetchData();
        }
      }
    };

    fetchData({ force: true, source: "initial" });

    // Coalesce rajadas de eventos do realtime (ex.: múltiplas mudanças
    // em `matches` durante jogos ao vivo) num único refresh por janela.
    const scheduleRealtimeRefresh = () => {
      if (realtimeDebounceRef.current) {
        clearTimeout(realtimeDebounceRef.current);
        refreshTelemetry.markCoalescedRealtime();
      }
      realtimeDebounceRef.current = setTimeout(() => {
        realtimeDebounceRef.current = null;
        if (!cancelled) void fetchData({ source: "realtime" });
      }, REALTIME_DEBOUNCE_MS);
    };

    const channel = supabase
      .channel('live-matches-premium')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        () => scheduleRealtimeRefresh()
      )
      .subscribe();

    return () => {
      cancelled = true;
      if (realtimeDebounceRef.current) {
        clearTimeout(realtimeDebounceRef.current);
        realtimeDebounceRef.current = null;
      }
      if (refreshingTimerRef.current) {
        clearTimeout(refreshingTimerRef.current);
        refreshingTimerRef.current = null;
      }
      supabase.removeChannel(channel);
    };
  }, [accessReady, hasAccess]);

  if (!accessReady) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="rounded-xl border border-border/40 bg-card/30 p-6 space-y-4">
            <div className="h-5 w-40 rounded bg-muted animate-pulse" />
            <div className="h-24 w-full rounded-xl bg-muted animate-pulse" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-40 rounded-xl bg-muted animate-pulse" />
              <div className="h-40 rounded-xl bg-muted animate-pulse" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-6 space-y-6">
          <PremiumPaywall 
            feature="Apostas Premium"
            description="Acesse ferramentas avançadas de análise: Value Bet Radar, Monte Carlo Simulator, xG Tracker e muito mais."
          />

          {/* Locked tools showcase — generates upgrade desire */}
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                16 ferramentas no Modo Pro
              </h2>
              <Badge variant="outline" className="text-[10px] border-amber-500/30 text-amber-400 bg-amber-500/10">
                Bloqueado
              </Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {TOOL_CATALOGUE.map((tool) => (
                <div
                  key={tool.id}
                  className="relative p-4 rounded-lg border border-border/40 bg-card/30 overflow-hidden"
                >
                  <div className="blur-sm opacity-60 select-none pointer-events-none">
                    <p className="text-sm font-semibold truncate">{tool.name}</p>
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-1">
                      {tool.tier}
                    </p>
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-gradient-to-t from-background/80 to-background/20">
                    <LockIcon size={16} className="text-muted-foreground" />
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      {tool.name}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[9px] px-1.5 py-0 h-4 mt-0.5",
                        tool.tier === "elite"
                          ? "border-primary/40 text-primary bg-primary/5"
                          : "border-border/50 text-muted-foreground"
                      )}
                    >
                      {tool.tier === "elite" ? "Elite" : "Premium"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/plans" className="block">
              <Button className="w-full gap-2" size="lg">
                <CrownIcon size={16} />
                Desbloquear Modo Pro
              </Button>
            </Link>
          </section>
        </main>
      </div>
    );
  }

  // Wrapper that locks an Elite-only tool when user is Premium
  const ToolSlot = ({ tier, children }: { tier: ToolTier; children: React.ReactNode }) => {
    if (canUseTool(tier)) return <>{children}</>;
    return (
      <div className="relative">
        <div className="pointer-events-none select-none blur-[2px] opacity-50">{children}</div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70 rounded-lg backdrop-blur-sm">
          <LockIcon size={20} className="text-primary" />
          <p className="text-xs font-semibold">Recurso Elite</p>
          <Link to="/plans">
            <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1 border-primary/40 text-primary">
              <CrownIcon size={12} />
              Fazer upgrade
            </Button>
          </Link>
        </div>
      </div>
    );
  };

  const ToolSkeleton = () => (
    <div className="rounded-xl border border-border/40 bg-card/30 p-4 min-h-[220px]">
      <ToolPlaceholder rows={3} rowHeight={64} />
    </div>
  );

  // Pequeno cabeçalho de seção (uniforme entre abas)
  const SectionHeader = ({ label, count }: { label: string; count: number }) => (
    <div className="flex items-center gap-2 px-1">
      <div className="h-px flex-1 bg-border/50" />
      <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-semibold">
        {label}
      </p>
      <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-border/50 text-muted-foreground">
        {count}
      </Badge>
      <div className="h-px flex-1 bg-border/50" />
    </div>
  );

  const visibleToolCount = TOOL_CATALOGUE.filter((t) => canUseTool(t.tier)).length;
  const hasDashboardData = predictions.length > 0 || liveMatches.length > 0 || totalPredictions > 0;
  const activeTool = TOOL_CATALOGUE.find((tool) => tool.id === activeToolId) ?? TOOL_CATALOGUE[0];

  const renderToolContent = (toolId: string): ReactNode => {
    switch (toolId) {
      case "value-bet-radar":
        return <ValueBetRadar predictions={predictions} />;
      case "confidence-heatmap":
        return <ConfidenceHeatmap predictions={predictions} />;
      case "odds-steam-alerts":
        return <OddsSteamAlerts />;
      case "live-momentum":
        return <LiveMomentumScore liveMatches={liveMatches} />;
      case "xg-live-tracker":
        return <XGLiveTracker liveMatches={liveMatches} />;
      case "cash-out-advisor":
        return <CashOutAdvisor />;
      case "pattern-matcher":
        return <PatternMatcher />;
      case "confidence-timeline":
        return <ConfidenceTimeline />;
      case "injury-impact":
        return <InjuryImpactScore />;
      case "weather-factor":
        return <WeatherFactor />;
      case "monte-carlo":
        return <MonteCarloSimulator />;
      case "kelly-value-detector":
        return <KellyValueDetector />;
      case "combo-builder":
        return <ComboBuilderLite />;
      case "agent-consensus":
        return <AgentConsensusPanel />;
      case "agent-intelligence":
        return <AgentIntelligenceDashboard />;
      case "ai-smart-combos":
        return <AISmartCombos />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      <Header />
      
      <main className="container mx-auto px-4 py-6 relative z-10 space-y-6">
        {/* SECTION 1 - Elite Banner with integrated metrics */}
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 shadow-[0_0_40px_-15px_hsl(var(--primary)/0.4)]">
          <img
            src={eliteBanner}
            alt="Modo Elite"
            className="w-full h-28 sm:h-36 md:h-44 object-cover"
            loading="lazy"
          />
          {/* Single cohesive overlay (no duplicated gradients) */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10" />

          {/* Tier badge */}
          <Badge
            className={cn(
              "absolute top-3 right-3 text-[10px] px-2 py-0.5 backdrop-blur-sm gap-1",
              isElite
                ? "bg-primary/20 text-primary border-primary/40"
                : "bg-amber-500/20 text-amber-400 border-amber-500/40"
            )}
          >
            <CrownIcon size={10} />
            {isElite ? "ELITE" : "PREMIUM"}
          </Badge>

          {/* Title only — metrics live in the strip below */}
          <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-primary font-semibold mb-1">
              {isElite ? "Modo Elite" : "Modo Premium"}
            </p>
            <h1 className="text-base sm:text-lg md:text-xl font-bold text-foreground leading-tight">
              Inteligência profissional em tempo real
            </h1>
          </div>
        </div>

        {/* SECTION 2 - Compact metrics strip (single row, dividers, no card noise) */}
        <div className="grid grid-cols-3 rounded-xl border border-border/50 bg-card/40 divide-x divide-border/50 overflow-hidden">
          <div className="px-3 py-2.5 text-center">
            <p className="text-base sm:text-lg font-bold tabular-nums text-foreground leading-none">
              {totalPredictions > 0 ? totalPredictions.toLocaleString('pt-BR') : '—'}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1 truncate">Previsões</p>
          </div>
          <div className="px-3 py-2.5 text-center">
            <p className="text-base sm:text-lg font-bold tabular-nums text-primary leading-none">
              {liveMatches.length}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1 truncate">Ao Vivo</p>
          </div>
          <div className="px-3 py-2.5 text-center">
            <p className="text-base sm:text-lg font-bold tabular-nums text-foreground leading-none">
              {visibleToolCount}
              <span className="text-[11px] font-normal text-muted-foreground">/16</span>
            </p>
            <p className="text-[10px] text-muted-foreground mt-1 truncate">Ferramentas</p>
          </div>
        </div>

        {/* Live matches strip — count already shown in metrics, so only list teams */}
        {liveMatches.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/5 border border-destructive/20 overflow-hidden">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
            </span>
            <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide flex-1 min-w-0">
              {liveMatches.slice(0, 4).map((m) => (
                <Link
                  key={m.id}
                  to={`/match/${m.id}`}
                  className="text-[11px] text-muted-foreground hover:text-foreground transition-colors shrink-0 whitespace-nowrap"
                >
                  {m.home_team} vs {m.away_team}
                </Link>
              ))}
              {liveMatches.length > 4 && (
                <span className="text-[11px] text-muted-foreground shrink-0">+{liveMatches.length - 4}</span>
              )}
            </div>
          </div>
        )}

        <section className="space-y-4">
          <SectionHeader label={GROUP_LABELS[activeTool.group]} count={TOOL_CATALOGUE.filter((tool) => tool.group === activeTool.group).length} />

          <div className="rounded-2xl border border-border/50 bg-card/35 p-2">
            <div className="grid grid-cols-5 gap-2 sm:flex sm:flex-wrap">
              {TOOL_CATALOGUE.map((tool) => {
                const selected = tool.id === activeToolId;
                const unlocked = canUseTool(tool.tier);
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setActiveToolId(tool.id);
                      navigate(`/premium-bets/tool/${tool.id}`);
                    }}
                    className={cn(
                      "relative flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-center transition-all",
                      selected
                        ? "border-primary/50 bg-primary/10 shadow-[0_0_0_1px_hsl(var(--primary)/0.15)]"
                        : "border-border/40 bg-background/40 hover:border-primary/30 hover:bg-muted/30",
                      !unlocked && "opacity-85"
                    )}
                  >
                    <tool.Icon size={18} className={selected ? "text-primary" : "text-muted-foreground"} strokeWidth={1.75} />
                    <span className={cn("text-[9px] leading-tight", selected ? "text-foreground font-semibold" : "text-muted-foreground")}>{tool.shortLabel}</span>
                    {!unlocked && (
                      <div className="absolute top-1.5 right-1.5">
                        <LockIcon size={11} className="text-primary/80" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-border/50 bg-card/25 p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <activeTool.Icon size={18} className="text-primary" strokeWidth={1.75} />
                  <h2 className="text-sm sm:text-base font-semibold leading-tight">{activeTool.name}</h2>
                </div>
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 max-w-2xl">
                  {activeTool.summary}
                </p>
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "shrink-0 text-[9px] uppercase tracking-wide",
                  activeTool.tier === "elite"
                    ? "border-primary/40 text-primary bg-primary/5"
                    : "border-border/50 text-muted-foreground"
                )}
              >
                {activeTool.tier}
              </Badge>
            </div>

            {loading && !hasLoadedOnceRef.current && !hasDashboardData ? (
              <ToolSkeleton />
            ) : activeTool.group === "live" && liveMatches.length === 0 && activeTool.id !== "cash-out-advisor" ? (
              <div className="text-center py-12 space-y-4">
                <div className="relative w-20 h-20 mx-auto">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-destructive/10 via-muted/30 to-transparent animate-pulse" />
                  <div className="absolute inset-3 rounded-full bg-gradient-to-t from-background to-muted/40 border border-border/30" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <LivePulseIcon size={32} className="text-muted-foreground/40" />
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium">Nenhum jogo ao vivo</h3>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                    Esta ferramenta aparece automaticamente quando houver partidas em andamento.
                  </p>
                </div>
              </div>
            ) : (
              <ToolSlot tier={activeTool.tier}>{renderToolContent(activeTool.id)}</ToolSlot>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 py-1">
            {refreshing ? (
              <>
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary animate-pulse" aria-hidden />
                <p className="text-[11px] text-muted-foreground/70">Atualizando dados em segundo plano...</p>
              </>
            ) : (
              <>
                <CheckIcon size={12} className="text-primary/50" />
                <p className="text-[11px] text-muted-foreground/70 transition-opacity duration-500">
                  {systemStatusMessages[statusIndex]}
                </p>
              </>
            )}
          </div>
        </section>

        {/* SECTION 5 - Floating Action Button with tooltip */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                className="fixed bottom-24 right-4 sm:bottom-8 sm:right-8 h-12 w-12 rounded-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 z-50"
              >
                <SparkleIcon size={20} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left" className="text-xs">
              Gerar nova análise
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Footer - minimal */}
        <div className="flex items-center justify-center gap-3 py-4 text-xs text-muted-foreground/60">
          <span>{visibleToolCount} de 16 ferramentas ativas</span>
          <span>•</span>
          <span>Atualização em tempo real</span>
        </div>

        <RefreshTelemetryPanel />
      </main>
    </div>
  );
};

export default PremiumBets;
