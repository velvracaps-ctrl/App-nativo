import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ChevronDown,
  ShieldCheck,
  ShieldAlert,
  Radar,
  Activity,
  Cpu,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";

export type OracleVoices = {
  tactician?: { confidence?: number | null; output?: any } | null;
  sentinel?: { confidence?: number | null; output?: any } | null;
  maestro?: { confidence?: number | null; output?: any } | null;
  drift?: any;
  ensemble_markets?: Array<{
    market_name: string;
    final_probability: number;
    ci_lower: number;
    ci_upper: number;
    sentinel_score?: number | null;
    consensus_confidence?: string;
  }>;
} | null;

type DecisionEntry = {
  market: string;
  finalPct: number;
  status: "selecionado" | "evitado" | "bloqueado" | "neutro";
  reasons: string[];
};

interface OracleAuditLogProps {
  voices: OracleVoices;
  finalDecision: string;
  bestMarket: string;
  finalProbability: number;
  predictions?: Array<{
    market_name: string;
    probability: number;
    is_value_bet?: boolean | null;
    is_filtered_out?: boolean | null;
    analysis_layers?: any;
  }>;
}

function pct(n: number | null | undefined) {
  if (n == null || !Number.isFinite(Number(n))) return "—";
  return `${Math.round(Number(n) * 100)}%`;
}

export const OracleAuditLog = ({
  voices,
  finalDecision,
  bestMarket,
  finalProbability,
  predictions = [],
}: OracleAuditLogProps) => {
  const [open, setOpen] = useState(false);

  const blocked: string[] = voices?.sentinel?.output?.blocked_markets ?? [];
  const sentinelScores: Record<string, number> =
    voices?.sentinel?.output?.market_scores ?? {};
  const tacticianAdjustments: Record<string, number> =
    voices?.tactician?.output?.adjustments ?? {};
  const driftMarkets: any[] = Array.isArray(voices?.drift?.markets_in_drift)
    ? voices.drift.markets_in_drift
    : [];
  const ensembleMarkets = voices?.ensemble_markets ?? [];

  const ensembleByMarket = new Map(
    ensembleMarkets.map((e) => [e.market_name, e]),
  );

  // Construir decisões por mercado a partir das predições
  const decisions: DecisionEntry[] = predictions.map((p) => {
    const finalPct = Math.round(Number(p.probability) * 100);
    const isBlocked = blocked.includes(p.market_name);
    const sentinelScore = sentinelScores[p.market_name];
    const tacticDelta = tacticianAdjustments[p.market_name];
    const ensemble = ensembleByMarket.get(p.market_name);
    const reasons: string[] = [];

    if (ensemble) {
      reasons.push(
        `Maestro estimou ${pct(ensemble.final_probability)} [IC ${pct(ensemble.ci_lower)}–${pct(ensemble.ci_upper)}]`,
      );
    }
    if (typeof tacticDelta === "number") {
      reasons.push(
        `Tactician ajustou ${tacticDelta > 0 ? "+" : ""}${(tacticDelta * 100).toFixed(1)}pp por contexto`,
      );
    }
    if (typeof sentinelScore === "number") {
      reasons.push(
        `Sentinel score ${sentinelScore.toFixed(2)} ${sentinelScore < 0.5 ? "(degradado)" : "(saudável)"}`,
      );
    }
    if (driftMarkets.some((d: any) => d?.market_name === p.market_name)) {
      reasons.push("Drift detectado nas últimas 4 semanas");
    }

    let status: DecisionEntry["status"] = "neutro";
    if (isBlocked || p.is_filtered_out) {
      status = "bloqueado";
      reasons.unshift(
        isBlocked
          ? "Sentinel bloqueou este mercado (QA gate)"
          : "Painel filtrou este mercado",
      );
    } else if (p.is_value_bet) {
      status = "selecionado";
      reasons.unshift(
        `Painel escolheu como melhor tese (consenso ${Math.round(finalProbability * 100)}% → ${finalDecision})`,
      );
    } else if (finalPct < 55) {
      status = "evitado";
      reasons.unshift("Probabilidade abaixo do limiar mínimo (55%)");
    } else {
      reasons.unshift("Mantido como mercado secundário");
    }

    return { market: p.market_name, finalPct, status, reasons };
  });

  const selectedCount = decisions.filter((d) => d.status === "selecionado").length;
  const blockedCount = decisions.filter((d) => d.status === "bloqueado").length;
  const avoidedCount = decisions.filter((d) => d.status === "evitado").length;

  const hasAnyVoice =
    !!voices?.tactician || !!voices?.sentinel || !!voices?.maestro || !!voices?.drift || ensembleMarkets.length > 0;

  if (!hasAnyVoice && decisions.length === 0) return null;

  return (
    <Card className="overflow-hidden border border-primary/20">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger className="w-full">
          <div className="p-4 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors">
            <div className="flex items-center gap-3 text-left">
              <Radar size={20} className="text-primary" />
              <div>
                <h3 className="text-sm font-semibold">Log de Auditoria Oracle</h3>
                <p className="text-[11px] text-muted-foreground">
                  Vozes consultivas, bloqueios e justificativas por mercado
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {selectedCount > 0 && (
                <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-300 border-emerald-500/30">
                  ✓ {selectedCount}
                </Badge>
              )}
              {blockedCount > 0 && (
                <Badge variant="outline" className="text-[10px] bg-red-500/10 text-red-300 border-red-500/30">
                  ⛔ {blockedCount}
                </Badge>
              )}
              {avoidedCount > 0 && (
                <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-300 border-amber-500/30">
                  ⚠ {avoidedCount}
                </Badge>
              )}
              <ChevronDown
                size={16}
                className={`text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
              />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-4 border-t border-border/50 pt-4">
            {/* Vozes Oracle ativas */}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Vozes consultadas pelo Painel
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <VoiceRow
                  icon={Cpu}
                  label="Maestro (Ensemble)"
                  active={!!voices?.maestro || ensembleMarkets.length > 0}
                  detail={
                    ensembleMarkets.length > 0
                      ? `${ensembleMarkets.length} mercados com IC 95%`
                      : voices?.maestro
                        ? "Consenso bayesiano disponível"
                        : "Sem corrida recente"
                  }
                />
                <VoiceRow
                  icon={Activity}
                  label="Tactician (Contexto)"
                  active={!!voices?.tactician}
                  detail={
                    Object.keys(tacticianAdjustments).length > 0
                      ? `${Object.keys(tacticianAdjustments).length} ajustes contextuais`
                      : "Sem ajustes"
                  }
                />
                <VoiceRow
                  icon={ShieldCheck}
                  label="Sentinel (QA Gate)"
                  active={!!voices?.sentinel}
                  detail={
                    blocked.length > 0
                      ? `${blocked.length} mercado(s) bloqueado(s)`
                      : Object.keys(sentinelScores).length > 0
                        ? `${Object.keys(sentinelScores).length} mercados auditados`
                        : "Sem bloqueios"
                  }
                />
                <VoiceRow
                  icon={ShieldAlert}
                  label="Drift Detector"
                  active={!!voices?.drift}
                  detail={
                    driftMarkets.length > 0
                      ? `${driftMarkets.length} mercado(s) em drift`
                      : "Sem degradação"
                  }
                />
              </div>
            </div>

            {/* Bloqueios do Sentinel */}
            {blocked.length > 0 && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <ShieldAlert size={14} className="text-red-400" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-red-300">
                    Bloqueados pelo Sentinel
                  </span>
                </div>
                <ul className="text-xs text-foreground/90 space-y-1">
                  {blocked.map((m) => (
                    <li key={m} className="flex items-center justify-between gap-2">
                      <span>• {m}</span>
                      {typeof sentinelScores[m] === "number" && (
                        <span className="text-[10px] text-muted-foreground">
                          score {sentinelScores[m].toFixed(2)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Decisões por mercado */}
            {decisions.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Decisão do Painel por mercado
                </p>
                <div className="space-y-2">
                  {decisions.map((d) => (
                    <DecisionRow key={d.market} entry={d} />
                  ))}
                </div>
              </div>
            )}

            <p className="text-[10px] text-muted-foreground leading-relaxed pt-2 border-t border-border/40">
              As vozes Oracle são consultivas. A decisão final permanece com o Painel de
              Especialistas (Estatística 40% · Contexto 25% · Mercado 20% · Risco 15%).
              Melhor tese: <span className="text-foreground font-medium">{bestMarket}</span>.
            </p>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

function VoiceRow({
  icon: Icon,
  label,
  active,
  detail,
}: {
  icon: any;
  label: string;
  active: boolean;
  detail: string;
}) {
  return (
    <div
      className={`rounded-md border p-2.5 flex items-start gap-2 ${
        active ? "border-primary/30 bg-primary/5" : "border-border/40 bg-muted/20 opacity-60"
      }`}
    >
      <Icon size={14} className={active ? "text-primary mt-0.5" : "text-muted-foreground mt-0.5"} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium leading-tight">{label}</p>
        <p className="text-[10px] text-muted-foreground mt-0.5">{detail}</p>
      </div>
      {active ? (
        <CheckCircle2 size={12} className="text-emerald-400 shrink-0 mt-1" />
      ) : (
        <XCircle size={12} className="text-muted-foreground shrink-0 mt-1" />
      )}
    </div>
  );
}

function DecisionRow({ entry }: { entry: DecisionEntry }) {
  const styles =
    entry.status === "selecionado"
      ? { bg: "bg-emerald-500/5", border: "border-emerald-500/30", text: "text-emerald-300", icon: CheckCircle2, label: "Selecionado" }
      : entry.status === "bloqueado"
        ? { bg: "bg-red-500/5", border: "border-red-500/30", text: "text-red-300", icon: XCircle, label: "Bloqueado" }
        : entry.status === "evitado"
          ? { bg: "bg-amber-500/5", border: "border-amber-500/30", text: "text-amber-300", icon: AlertTriangle, label: "Evitado" }
          : { bg: "bg-muted/20", border: "border-border/40", text: "text-muted-foreground", icon: Activity, label: "Secundário" };
  const Icon = styles.icon;
  return (
    <div className={`rounded-md border ${styles.border} ${styles.bg} p-2.5 space-y-1.5`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Icon size={13} className={styles.text} />
          <span className="text-xs font-medium truncate">{entry.market}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] text-muted-foreground">{entry.finalPct}%</span>
          <Badge variant="outline" className={`text-[9px] h-4 ${styles.text} ${styles.border}`}>
            {styles.label}
          </Badge>
        </div>
      </div>
      <ul className="text-[10px] text-foreground/80 space-y-0.5 pl-5">
        {entry.reasons.map((r, i) => (
          <li key={i} className="leading-relaxed">• {r}</li>
        ))}
      </ul>
    </div>
  );
}