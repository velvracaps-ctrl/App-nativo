import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { TrendUpIcon } from "@/components/icons";
import {
  Brain,
  Activity,
  LineChart,
  ShieldAlert,
  Users,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  MessageSquare,
} from "lucide-react";
import { useState } from "react";

type ExpertAnalysis = {
  probability: number;
  best_market: string;
  confidence_level: "Alta" | "Média" | "Baixa" | string;
  justification: string;
  risk_level?: "baixo" | "médio" | "alto" | string;
};

export type ExpertPanelData = {
  panel: {
    stats: ExpertAnalysis;
    context: ExpertAnalysis;
    market: ExpertAnalysis;
    risk: ExpertAnalysis;
    debate: string[];
    final_analysis: string;
  };
  consensus: {
    final_probability: number;
    best_market: string;
    consensus_confidence: "alta" | "média" | "baixa" | string;
    consensus_risk: "baixo" | "médio" | "alto" | string;
    decision:
      | "entrar"
      | "entrar_com_odd_maior"
      | "evitar"
      | "aguardar_ao_vivo"
      | string;
    dispersion: number;
    avg_confidence: number;
  };
  weights?: { stats: number; context: number; market: number; risk: number };
  oracle_voices?: any;
  generated_at?: string;
};

interface ExpertPanelCardProps {
  data: ExpertPanelData;
  homeTeam: string;
  awayTeam: string;
}

const EXPERTS = [
  {
    key: "stats" as const,
    label: "Estatística",
    icon: Activity,
    weight: 40,
    accent: "text-blue-400",
    border: "border-blue-500/30",
  },
  {
    key: "context" as const,
    label: "Contexto",
    icon: Brain,
    weight: 25,
    accent: "text-purple-400",
    border: "border-purple-500/30",
  },
  {
    key: "market" as const,
    label: "Mercado",
    icon: LineChart,
    weight: 20,
    accent: "text-emerald-400",
    border: "border-emerald-500/30",
  },
  {
    key: "risk" as const,
    label: "Risco",
    icon: ShieldAlert,
    weight: 15,
    accent: "text-amber-400",
    border: "border-amber-500/30",
  },
];

function decisionLabel(decision: string) {
  switch (decision) {
    case "entrar":
      return { text: "✅ Entrar", className: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" };
    case "entrar_com_odd_maior":
      return { text: "⏳ Entrar c/ odd maior", className: "bg-amber-500/20 text-amber-300 border-amber-500/40" };
    case "aguardar_ao_vivo":
      return { text: "👁 Aguardar ao vivo", className: "bg-blue-500/20 text-blue-300 border-blue-500/40" };
    case "evitar":
      return { text: "🛑 Evitar", className: "bg-red-500/20 text-red-300 border-red-500/40" };
    default:
      return { text: decision, className: "bg-muted text-foreground" };
  }
}

// Converte nível de confiança textual em score 0-100
function confidenceToScore(level?: string): number {
  const normalized = (level || "").toString().toLowerCase().trim();
  if (normalized.startsWith("alta") || normalized === "high") return 85;
  if (normalized.startsWith("méd") || normalized.startsWith("med") || normalized === "medium") return 60;
  if (normalized.startsWith("baixa") || normalized === "low") return 35;
  return 50;
}

function confidenceColor(score: number): string {
  if (score >= 75) return "bg-emerald-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-red-500";
}

function confidenceTextColor(score: number): string {
  if (score >= 75) return "text-emerald-400";
  if (score >= 50) return "text-amber-400";
  return "text-red-400";
}

export const ExpertPanelCard = ({ data, homeTeam, awayTeam }: ExpertPanelCardProps) => {
  const { panel, consensus } = data;
  const finalPct = Math.round(consensus.final_probability * 100);
  const decision = decisionLabel(consensus.decision);
  const [debateOpen, setDebateOpen] = useState(false);

  // Calcular divergências de cada IA em relação ao consenso final
  const divergences = EXPERTS.map(({ key, label, accent }) => {
    const expert = panel[key];
    if (!expert) return null;
    const expertPct = Math.round(Number(expert.probability) * 100);
    const delta = expertPct - finalPct;
    const confidenceScore = confidenceToScore(expert.confidence_level);
    return {
      key,
      label,
      accent,
      expertPct,
      delta,
      confidenceLevel: expert.confidence_level,
      confidenceScore,
    };
  }).filter(Boolean) as Array<{
    key: string;
    label: string;
    accent: string;
    expertPct: number;
    delta: number;
    confidenceLevel: string;
    confidenceScore: number;
  }>;

  const maxDelta = Math.max(...divergences.map((d) => Math.abs(d.delta)));
  const dispersionPct = (consensus.dispersion * 100).toFixed(1);
  const debateCount = panel.debate?.length ?? 0;
  const avgConfidencePct = Math.round(consensus.avg_confidence * 100);

  return (
    <Card className="overflow-hidden border border-primary/20">
      <div className="p-5 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-primary" />
            <div>
              <h3 className="text-lg font-semibold">Painel de Especialistas</h3>
              <p className="text-xs text-muted-foreground">
                4 IAs analisaram, debateram e chegaram a um consenso
              </p>
            </div>
          </div>
          <Badge variant="outline" className={decision.className}>
            {decision.text}
          </Badge>
        </div>

        {/* Grid das 4 IAs */}
        <div className="grid gap-3 sm:grid-cols-2">
          {EXPERTS.map(({ key, label, icon: Icon, weight, accent, border }) => {
            const expert = panel[key];
            if (!expert) return null;
            const pct = Math.round(Number(expert.probability) * 100);
            return (
              <div
                key={key}
                className={`rounded-lg border ${border} bg-muted/30 p-3 space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon size={16} className={accent} />
                    <span className="text-sm font-medium">IA {label}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    Peso {weight}%
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className={`text-2xl font-bold ${accent}`}>{pct}%</span>
                  <span className="text-xs text-muted-foreground">
                    {expert.confidence_level}
                  </span>
                </div>
                <Progress value={pct} className="h-1" />
                <p className="text-xs text-muted-foreground line-clamp-3">
                  <span className="text-foreground font-medium">
                    {expert.best_market}
                  </span>
                  {" — "}
                  {expert.justification}
                </p>
                {key === "risk" && expert.risk_level && (
                  <Badge variant="outline" className="text-[10px]">
                    Risco: {expert.risk_level}
                  </Badge>
                )}
              </div>
            );
          })}
        </div>

        {/* Debate */}
        {(debateCount > 0 || divergences.length > 0) && (
          <Collapsible open={debateOpen} onOpenChange={setDebateOpen}>
            <CollapsibleTrigger className="w-full group">
              <div className="rounded-lg bg-muted/20 border border-border/50 p-3 hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare size={14} className="text-primary" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Resumo do Debate
                    </span>
                    <Badge variant="outline" className="text-[10px] h-5">
                      {debateCount} pontos
                    </Badge>
                    <Badge variant="outline" className="text-[10px] h-5">
                      Divergência {dispersionPct}%
                    </Badge>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`text-muted-foreground transition-transform ${
                      debateOpen ? "rotate-180" : ""
                    }`}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground text-left mt-1">
                  {debateOpen
                    ? "Toque para recolher"
                    : "Toque para ver divergências e ajustes que mudaram o consenso"}
                </p>
              </div>
            </CollapsibleTrigger>

            <CollapsibleContent className="space-y-3 pt-3">
              {/* Confiança média do consenso */}
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Confiança Média do Consenso
                  </span>
                  <span
                    className={`text-sm font-bold ${confidenceTextColor(avgConfidencePct)}`}
                  >
                    {avgConfidencePct}%
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${confidenceColor(avgConfidencePct)}`}
                    style={{ width: `${avgConfidencePct}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Calculada a partir das confianças individuais das 4 IAs após o debate.
                </p>
              </div>

              {/* Divergências em relação ao consenso */}
              {divergences.length > 0 && (
                <div className="rounded-lg border border-border/50 bg-background/40 p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Divergências e Confiança por IA
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Consenso {finalPct}% • Δ máx {maxDelta}pp
                    </span>
                  </div>

                  <div className="space-y-3">
                    {divergences.map(({ key, label, accent, expertPct, delta, confidenceLevel, confidenceScore }) => {
                      const isAbove = delta > 0;
                      const isNeutral = delta === 0;
                      const Icon = isNeutral
                        ? Minus
                        : isAbove
                        ? ArrowUpRight
                        : ArrowDownRight;
                      const deltaColor = isNeutral
                        ? "text-muted-foreground"
                        : isAbove
                        ? "text-emerald-400"
                        : "text-red-400";
                      // Barra: posição relativa ao consenso (50% = consenso, esquerda = abaixo, direita = acima)
                      const barPosition = 50 + Math.max(-45, Math.min(45, delta));
                      return (
                        <div key={key} className="space-y-1.5 pb-2 border-b border-border/30 last:border-0 last:pb-0">
                          <div className="flex items-center justify-between text-xs">
                            <span className={`font-medium ${accent}`}>
                              IA {label}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-foreground/80">{expertPct}%</span>
                              <span
                                className={`flex items-center gap-0.5 font-semibold ${deltaColor}`}
                              >
                                <Icon size={12} />
                                {isNeutral ? "0" : `${isAbove ? "+" : ""}${delta}`}pp
                              </span>
                            </div>
                          </div>
                          <div className="relative h-1.5 rounded-full bg-muted/40 overflow-hidden">
                            {/* Linha do consenso */}
                            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-primary/60 z-10" />
                            {/* Marcador da IA */}
                            <div
                              className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3 w-3 rounded-full border-2 border-background ${
                                isNeutral
                                  ? "bg-muted-foreground"
                                  : isAbove
                                  ? "bg-emerald-500"
                                  : "bg-red-500"
                              }`}
                              style={{ left: `${barPosition}%` }}
                            />
                          </div>

                          {/* Medidor de confiança individual da IA */}
                          <div className="space-y-1 pt-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-muted-foreground uppercase tracking-wider">
                                Confiança ({confidenceLevel})
                              </span>
                              <span
                                className={`font-semibold ${confidenceTextColor(confidenceScore)}`}
                              >
                                {confidenceScore}/100
                              </span>
                            </div>
                            <div className="relative h-1.5 rounded-full bg-muted/40 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${confidenceColor(confidenceScore)}`}
                                style={{ width: `${confidenceScore}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[10px] text-muted-foreground leading-relaxed pt-1 border-t border-border/40">
                    {consensus.dispersion > 0.15
                      ? "⚠️ Alta divergência entre IAs — consenso ajustado para baixo a confiança."
                      : consensus.dispersion > 0.08
                      ? "Divergência moderada — pesos aplicados conforme expertise de cada IA."
                      : "Baixa divergência — IAs convergiram naturalmente para o mesmo cenário."}
                  </p>
                </div>
              )}

              {/* Pontos do debate */}
              {debateCount > 0 && (
                <div className="rounded-lg bg-muted/20 border border-border/50 p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <Brain size={14} className="text-primary" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Argumentos do Debate
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {panel.debate.map((point, i) => (
                      <li
                        key={i}
                        className="text-xs text-foreground/90 leading-relaxed flex gap-2"
                      >
                        <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ajuste final do consenso */}
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Como o consenso foi calculado
                </span>
                <p className="text-xs text-foreground/90 leading-relaxed">
                  Média ponderada: Estatística (40%) + Contexto (25%) + Mercado (20%) +
                  Risco (15%). Confiança média{" "}
                  <span className="font-semibold text-foreground">
                    {(consensus.avg_confidence * 100).toFixed(0)}%
                  </span>{" "}
                  • Resultado final{" "}
                  <span className="font-semibold text-primary">{finalPct}%</span>.
                </p>
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Consenso final */}
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendUpIcon size={18} className="text-primary" />
              <span className="text-sm font-semibold">Consenso Final</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                Confiança {consensus.consensus_confidence}
              </Badge>
              <Badge variant="outline" className="text-xs">
                Risco {consensus.consensus_risk}
              </Badge>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Melhor palpite</p>
              <p className="text-base font-bold">{consensus.best_market}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {homeTeam} vs {awayTeam}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-extrabold text-primary leading-none">
                {finalPct}%
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">
                Dispersão {(consensus.dispersion * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          <Progress value={finalPct} className="h-2" />

          {panel.final_analysis && (
            <p className="text-xs text-foreground/90 leading-relaxed pt-1">
              {panel.final_analysis}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};