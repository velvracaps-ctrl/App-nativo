import type { ComponentType, ReactNode } from "react";
import {
  AccuracyTargetIcon,
  LivePulseIcon,
  TrendUpIcon,
  ZapIcon,
  SparkleIcon,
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
} from "@/components/premium";

export type ToolGroup = "value" | "live" | "analysis" | "tools" | "elite";
export type ToolTier = "premium" | "elite";

export type ToolConfig = {
  id: string;
  name: string;
  shortLabel: string;
  summary: string;
  tier: ToolTier;
  group: ToolGroup;
  Icon: ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
};

export const GROUP_LABELS: Record<ToolGroup, string> = {
  value: "Radares de valor & mercado",
  live: "Tempo real",
  analysis: "Padrões & contexto",
  tools: "Simuladores & construtores",
  elite: "Agentes IA & combos inteligentes",
};

export const TOOL_CATALOGUE: ToolConfig[] = [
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

export const findTool = (id: string) => TOOL_CATALOGUE.find((t) => t.id === id);

export const renderToolContent = (
  toolId: string,
  ctx: { predictions: any[]; liveMatches: any[] }
): ReactNode => {
  switch (toolId) {
    case "value-bet-radar":
      return <ValueBetRadar predictions={ctx.predictions} />;
    case "confidence-heatmap":
      return <ConfidenceHeatmap predictions={ctx.predictions} />;
    case "odds-steam-alerts":
      return <OddsSteamAlerts />;
    case "live-momentum":
      return <LiveMomentumScore liveMatches={ctx.liveMatches} />;
    case "xg-live-tracker":
      return <XGLiveTracker liveMatches={ctx.liveMatches} />;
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