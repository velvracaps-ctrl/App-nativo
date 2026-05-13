import { useMemo } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  useWorldCupUserPredictions,
  useWorldCupMatches,
  useWorldCupAIPredictions,
  useWorldCupUserRanking,
} from "@/hooks/useWorldCup";
import {
  WCBrainIcon,
  WCTargetIcon,
  WCTrendUpIcon,
  WCZapIcon,
  WCSparklesIcon,
  WorldCupTrophyIcon,
  WCCheckCircleIcon,
  WCAlertIcon,
} from "@/components/icons";

interface MarketStat {
  label: string;
  correct: number;
  total: number;
  rate: number;
}

export const WorldCupPredictionProfile = () => {
  const { data: predictions } = useWorldCupUserPredictions();
  const { data: matches } = useWorldCupMatches();
  const { data: ranking } = useWorldCupUserRanking();

  const stats = useMemo(() => {
    if (!predictions || !matches || predictions.length === 0) return null;

    const finishedPredictions = predictions.filter(p => p.is_correct !== null);
    if (finishedPredictions.length === 0) return null;

    const matchMap = new Map(matches.map(m => [m.id, m]));

    // Categorize predictions
    const markets: Record<string, { correct: number; total: number }> = {
      "Resultado exato": { correct: 0, total: 0 },
      "Resultado 1X2": { correct: 0, total: 0 },
      "Gols totais": { correct: 0, total: 0 },
      "Ambas marcam": { correct: 0, total: 0 },
    };

    let drawPredictions = 0;
    let drawCorrect = 0;
    let highGoalPredictions = 0;
    let lowGoalPredictions = 0;

    for (const pred of finishedPredictions) {
      const match = matchMap.get(pred.match_id);
      if (!match || match.home_score === null || match.away_score === null) continue;

      const actualHome = match.home_score;
      const actualAway = match.away_score;

      // Exact score
      markets["Resultado exato"].total++;
      if (pred.is_exact) markets["Resultado exato"].correct++;

      // 1X2
      markets["Resultado 1X2"].total++;
      if (pred.is_correct) markets["Resultado 1X2"].correct++;

      // Goals
      const userGoals = pred.home_score + pred.away_score;
      const actualGoals = actualHome + actualAway;
      markets["Gols totais"].total++;
      if (Math.abs(userGoals - actualGoals) <= 1) markets["Gols totais"].correct++;

      // BTTS
      const userBtts = pred.home_score > 0 && pred.away_score > 0;
      const actualBtts = actualHome > 0 && actualAway > 0;
      markets["Ambas marcam"].total++;
      if (userBtts === actualBtts) markets["Ambas marcam"].correct++;

      // Tracking patterns
      if (pred.home_score === pred.away_score) drawPredictions++;
      if (pred.home_score === pred.away_score && actualHome === actualAway) drawCorrect++;
      if (userGoals >= 3) highGoalPredictions++;
      if (userGoals <= 1) lowGoalPredictions++;
    }

    const marketStats: MarketStat[] = Object.entries(markets)
      .filter(([, v]) => v.total > 0)
      .map(([label, v]) => ({
        label,
        correct: v.correct,
        total: v.total,
        rate: (v.correct / v.total) * 100,
      }))
      .sort((a, b) => b.rate - a.rate);

    const best = marketStats[0];
    const worst = marketStats[marketStats.length - 1];

    // Generate personalized tips
    const tips: string[] = [];
    const overallRate = finishedPredictions.filter(p => p.is_correct).length / finishedPredictions.length * 100;

    if (best && best.rate >= 50) {
      tips.push(`Seu ponto forte é "${best.label}" (${best.rate.toFixed(0)}%). Continue focando nesse mercado!`);
    }
    if (worst && worst.rate < 30 && worst.total >= 3) {
      tips.push(`"${worst.label}" precisa de atenção (${worst.rate.toFixed(0)}%). Consulte a IA antes de decidir.`);
    }
    if (drawPredictions / finishedPredictions.length < 0.1) {
      tips.push("Você raramente aposta em empates. Na Copa, ~25% dos jogos de grupo empatam.");
    }
    if (highGoalPredictions / finishedPredictions.length > 0.6) {
      tips.push("Muitos palpites com placar alto. Jogos de Copa tendem a ter menos gols que ligas.");
    }

    return {
      total: finishedPredictions.length,
      correct: finishedPredictions.filter(p => p.is_correct).length,
      exact: finishedPredictions.filter(p => p.is_exact).length,
      overallRate,
      marketStats,
      best,
      worst,
      tips,
    };
  }, [predictions, matches]);

  if (!stats) {
    return (
      <Card className="p-6 text-center border-border/50">
        <WCTargetIcon size={40} className="text-muted-foreground/40 mx-auto mb-3" />
        <h3 className="font-semibold text-foreground mb-1">Perfil de Palpiteiro</h3>
        <p className="text-sm text-muted-foreground">
          Faça palpites nos jogos da Copa para desbloquear seu perfil personalizado com dicas para aumentar seus acertos!
        </p>
      </Card>
    );
  }

  const levelConfig = stats.overallRate >= 70
    ? { label: "Expert", color: "text-amber-400", bg: "bg-amber-500/20", border: "border-amber-500/30" }
    : stats.overallRate >= 50
    ? { label: "Avançado", color: "text-emerald-400", bg: "bg-emerald-500/20", border: "border-emerald-500/30" }
    : stats.overallRate >= 30
    ? { label: "Intermediário", color: "text-primary", bg: "bg-primary/20", border: "border-primary/30" }
    : { label: "Iniciante", color: "text-muted-foreground", bg: "bg-muted/50", border: "border-border" };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 space-y-4 border-border/50">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <WCBrainIcon size={20} className="text-primary" />
            <div>
              <h3 className="font-semibold text-sm">Seu Perfil de Acertos</h3>
              <p className="text-[10px] text-muted-foreground">Análise adaptativa dos seus palpites</p>
            </div>
          </div>
          <Badge className={`${levelConfig.bg} ${levelConfig.color} ${levelConfig.border} text-xs`}>
            <WCZapIcon size={10} className="mr-1" />
            {levelConfig.label}
          </Badge>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-lg bg-muted/50">
            <p className="text-lg font-bold text-foreground">{stats.overallRate.toFixed(0)}%</p>
            <p className="text-[10px] text-muted-foreground">Acurácia</p>
          </div>
          <div className="p-2.5 rounded-lg bg-muted/50">
            <p className="text-lg font-bold text-foreground">{stats.correct}/{stats.total}</p>
            <p className="text-[10px] text-muted-foreground">Acertos</p>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-500/10">
            <p className="text-lg font-bold text-amber-400">{stats.exact}</p>
            <p className="text-[10px] text-muted-foreground">Exatos</p>
          </div>
        </div>

        {/* Market Performance */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Performance por Mercado
          </span>
          {stats.marketStats.map((market, i) => (
            <motion.div
              key={market.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="space-y-1"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  {i === 0 && stats.marketStats.length > 1 ? (
                    <WCTrendUpIcon size={12} className="text-green-400" />
                  ) : i === stats.marketStats.length - 1 && stats.marketStats.length > 1 ? (
                    <WCAlertIcon size={12} className="text-amber-400" />
                  ) : (
                    <WCTargetIcon size={12} className="text-muted-foreground" />
                  )}
                  <span className="text-foreground">{market.label}</span>
                </div>
                <span className="font-semibold tabular-nums">
                  {market.rate.toFixed(0)}%
                  <span className="text-muted-foreground font-normal ml-1">
                    ({market.correct}/{market.total})
                  </span>
                </span>
              </div>
              <Progress
                value={market.rate}
                className="h-1.5"
              />
            </motion.div>
          ))}
        </div>

        {/* Personalized Tips */}
        {stats.tips.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <WCSparklesIcon size={14} className="text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Dicas personalizadas
              </span>
            </div>
            {stats.tips.map((tip, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-start gap-2 p-2.5 rounded-lg bg-primary/5 border border-primary/20"
              >
                <WCBrainIcon size={14} className="text-primary mt-0.5 shrink-0" />
                <p className="text-xs text-foreground/80 leading-relaxed">{tip}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Ranking */}
        {ranking && ranking.current_rank && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-center gap-2">
              <WorldCupTrophyIcon size={16} className="text-amber-400" />
              <span className="text-sm font-medium">Ranking</span>
            </div>
            <span className="text-lg font-bold text-amber-400">#{ranking.current_rank}</span>
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default WorldCupPredictionProfile;
