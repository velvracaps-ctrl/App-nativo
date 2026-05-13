import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { SparkleIcon } from "@/components/icons";
import { useElitePredictions, type ElitePredictionRow } from "./useElitePredictions";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolPlaceholder } from "../ToolPlaceholder";
import { ConfidenceViewToggle, type ConfidenceViewMode } from "./ConfidenceViewToggle";
import { CacheNotice } from "@/components/premium/CacheNotice";

function aggregateLight(combinedProb: number, ev: number): { emoji: string; label: string; tone: string } {
  // combinedProb em 0..1, ev em multiplicador (>=1 é positivo)
  if (combinedProb >= 0.5 && ev >= 1.1) return { emoji: "🟢", label: "ENTRADA FORTE", tone: "text-primary" };
  if (combinedProb < 0.2 || ev < 0.9) return { emoji: "🔴", label: "RISCO ELEVADO", tone: "text-destructive" };
  return { emoji: "🟡", label: "ENTRADA MODERADA", tone: "text-amber-400" };
}

function pickLight(prob: number): { emoji: string; tone: string } {
  if (prob >= 0.7) return { emoji: "🟢", tone: "text-primary" };
  if (prob < 0.6) return { emoji: "🔴", tone: "text-destructive" };
  return { emoji: "🟡", tone: "text-amber-400" };
}

function ScoreBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="h-1.5 w-full rounded-full bg-muted/40 overflow-hidden">
      <div className="h-full bg-primary/80" style={{ width: `${pct}%` }} />
    </div>
  );
}

/**
 * Combos Inteligentes — gerados por IA com 3 perfis (Seguro, Equilibrado, Agressivo).
 * Toggle "Por pick" vs "Acumulado" para evitar confusão entre confiança individual e do múltiplo.
 */
export const AISmartCombos = () => {
  const { predictions, loading, refreshing, savedAt, fromCache } = useElitePredictions();
  const [mode, setMode] = useState<ConfidenceViewMode>("per_pick");

  const combos = useMemo(() => {
    if (predictions.length === 0) return [];

    const byMatch: Record<string, ElitePredictionRow[]> = {};
    predictions.forEach((p) => {
      if (!byMatch[p.match_id]) byMatch[p.match_id] = [];
      byMatch[p.match_id].push(p);
    });

    const bestPerMatch = Object.values(byMatch)
      .map((preds) =>
        preds.sort((a, b) => b.probability * (b.odds || 1) - a.probability * (a.odds || 1))[0]
      )
      .filter((p) => p.odds && p.odds >= 1.2 && p.probability >= 0.6)
      .sort((a, b) => b.probability - a.probability);

    const result: { name: string; description: string; picks: ElitePredictionRow[]; risk: "Baixo" | "Médio" | "Alto" }[] = [];

    if (bestPerMatch.length >= 2) {
      result.push({ name: "Combo Seguro", description: "2 seleções de alta confiança", picks: bestPerMatch.slice(0, 2), risk: "Baixo" });
    }
    if (bestPerMatch.length >= 3) {
      result.push({ name: "Combo Equilibrado", description: "3 seleções, bom equilíbrio risco/retorno", picks: bestPerMatch.slice(0, 3), risk: "Médio" });
    }
    if (bestPerMatch.length >= 4) {
      const aggressive = bestPerMatch.filter((p) => p.odds && p.odds >= 1.5).slice(0, 5);
      if (aggressive.length >= 3) {
        result.push({ name: "Combo Agressivo", description: `${aggressive.length} seleções com odds altas`, picks: aggressive, risk: "Alto" });
      }
    }
    return result;
  }, [predictions]);

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <SparkleIcon size={16} className="text-primary" />
        <h3 className="text-sm font-semibold">Combos Inteligentes IA</h3>
        <Badge variant="outline" className="ml-auto text-[10px] border-primary/30 text-primary bg-primary/5">
          Elite
        </Badge>
      </div>

      <ConfidenceViewToggle mode={mode} onChange={setMode} />
      <div className="space-y-2">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {refreshing && combos.length > 0 && (
          <p className="text-[10px] text-muted-foreground">Recalculando combos sem travar a tela...</p>
        )}
      </div>

      {loading ? (
        <ToolPlaceholder rows={3} rowHeight={80} message="Gerando combos…" hint="Buscando jogos de alta confiança" />
      ) : combos.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-6">
          Sem jogos com confiança suficiente para gerar combos no momento.
        </p>
      ) : (
        <div className="space-y-3">
          {combos.map((combo, ci) => {
            const totalOdds = combo.picks.reduce((acc, p) => acc * (p.odds || 1), 1);
            const combinedProbDec = combo.picks.reduce((acc, p) => acc * p.probability, 1);
            const combinedProb = combinedProbDec * 100;
            const ev = (combinedProb * totalOdds) / 100;
            const avgPickProb =
              combo.picks.reduce((a, p) => a + p.probability, 0) / Math.max(1, combo.picks.length);
            const avgScore = Math.round(avgPickProb * 100);
            const accScore = Math.round(combinedProbDec * 100);
            const accLight = aggregateLight(combinedProbDec, ev);
            const riskClass =
              combo.risk === "Baixo"
                ? "border-primary/30 text-primary"
                : combo.risk === "Médio"
                ? "border-amber-500/30 text-amber-400"
                : "border-destructive/30 text-destructive";

            return (
              <motion.div
                key={ci}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: ci * 0.08 }}
                className="p-3 rounded-lg border border-border/50 bg-muted/20"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold">{combo.name}</p>
                  <Badge variant="outline" className={`text-[10px] ${riskClass}`}>
                    Risco {combo.risk}
                  </Badge>
                </div>
                <p className="text-[10px] text-muted-foreground mb-2">{combo.description}</p>

                {mode === "per_pick" ? (
                  <>
                    <div className="space-y-1.5 mb-2">
                      {combo.picks.map((p, pi) => {
                        const lt = pickLight(p.probability);
                        return (
                          <div key={pi} className="flex items-center gap-2 text-[11px]">
                            <span aria-hidden className={lt.tone}>
                              {lt.emoji}
                            </span>
                            <span className="flex-1 truncate text-foreground/80">
                              {p.home_team} vs {p.away_team}
                            </span>
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {Math.round(p.probability * 100)}%
                            </span>
                            <Badge variant="secondary" className="font-mono text-[10px]">
                              {(p.odds || 0).toFixed(2)}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                    <div className="pt-2 border-t border-border/40">
                      <div className="flex items-center justify-between text-[10px] mb-1">
                        <span className="text-muted-foreground">Confiança média por pick</span>
                        <span className="font-semibold">{avgScore}/100</span>
                      </div>
                      <ScoreBar value={avgScore} />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-2">
                      <span aria-hidden className="text-base">
                        {accLight.emoji}
                      </span>
                      <span className={`text-xs font-semibold ${accLight.tone}`}>
                        {accLight.label}
                      </span>
                      <span className="ml-auto text-[10px] text-muted-foreground">
                        {combo.picks.length} seleções
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      <div className="text-center">
                        <p className="text-[9px] text-muted-foreground">Odds combinada</p>
                        <p className="text-sm font-bold text-primary">{totalOdds.toFixed(2)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[9px] text-muted-foreground">Prob. acerto total</p>
                        <p className="text-sm font-bold">{combinedProb.toFixed(1)}%</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[9px] text-muted-foreground">EV</p>
                        <p className={`text-sm font-bold ${ev >= 1 ? "text-primary" : "text-destructive"}`}>
                          {ev.toFixed(2)}x
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] mb-1">
                      <span className="text-muted-foreground">AI Score do acumulado</span>
                      <span className="font-semibold">{accScore}/100</span>
                    </div>
                    <ScoreBar value={accScore} />
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
