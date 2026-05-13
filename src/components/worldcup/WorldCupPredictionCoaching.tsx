import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { WorldCupAIPrediction } from "@/hooks/useWorldCup";
import {
  WCBrainIcon,
  WCZapIcon,
  WCTrendUpIcon,
  WCAlertIcon,
  WCTargetIcon,
  WCCheckCircleIcon,
  WCSparklesIcon,
} from "@/components/icons";

interface CoachingProps {
  aiPrediction: WorldCupAIPrediction | null;
  homeScore: number;
  awayScore: number;
  homeTeamName: string;
  awayTeamName: string;
  userAccuracy?: {
    totalPredictions: number;
    correctPredictions: number;
    bestMarket: string | null;
    worstMarket: string | null;
  };
}

interface CoachingTip {
  type: "positive" | "warning" | "insight";
  message: string;
  confidence: number;
}

export const WorldCupPredictionCoaching = ({
  aiPrediction,
  homeScore,
  awayScore,
  homeTeamName,
  awayTeamName,
  userAccuracy,
}: CoachingProps) => {
  const tips = useMemo(() => {
    if (!aiPrediction) return [];

    const result: CoachingTip[] = [];
    const userResult = homeScore > awayScore ? "home" : awayScore > homeScore ? "away" : "draw";
    const totalGoals = homeScore + awayScore;

    // 1. Result alignment check
    const aiTopResult =
      aiPrediction.home_win_probability >= aiPrediction.away_win_probability &&
      aiPrediction.home_win_probability >= aiPrediction.draw_probability
        ? "home"
        : aiPrediction.away_win_probability >= aiPrediction.draw_probability
        ? "away"
        : "draw";

    const aiTopProb = Math.max(
      aiPrediction.home_win_probability,
      aiPrediction.away_win_probability,
      aiPrediction.draw_probability
    );

    if (userResult === aiTopResult) {
      result.push({
        type: "positive",
        message: `Seu palpite está alinhado com a IA (${(aiTopProb * 100).toFixed(0)}% de chance). Boa leitura!`,
        confidence: aiTopProb,
      });
    } else {
      const userProb =
        userResult === "home"
          ? aiPrediction.home_win_probability
          : userResult === "away"
          ? aiPrediction.away_win_probability
          : aiPrediction.draw_probability;

      if (userProb < 0.25) {
        result.push({
          type: "warning",
          message: `A IA dá apenas ${(userProb * 100).toFixed(0)}% para esse resultado. Considere ajustar — palpites ousados rendem mais pontos se acertar!`,
          confidence: userProb,
        });
      } else {
        result.push({
          type: "insight",
          message: `Resultado possível (${(userProb * 100).toFixed(0)}%), mas a IA prefere ${
            aiTopResult === "home" ? `vitória ${homeTeamName}` : aiTopResult === "away" ? `vitória ${awayTeamName}` : "empate"
          } (${(aiTopProb * 100).toFixed(0)}%).`,
          confidence: userProb,
        });
      }
    }

    // 2. Goals insight
    const over25 = aiPrediction.over_25_probability || 0.45;
    if (totalGoals > 2 && over25 < 0.35) {
      result.push({
        type: "warning",
        message: `Muitos gols (${totalGoals}) para este jogo — a IA prevê apenas ${(over25 * 100).toFixed(0)}% de chance de +2.5 gols.`,
        confidence: over25,
      });
    } else if (totalGoals <= 1 && over25 > 0.65) {
      result.push({
        type: "insight",
        message: `Poucos gols no seu palpite. Este jogo tem ${(over25 * 100).toFixed(0)}% de chance de ter 3+ gols.`,
        confidence: over25,
      });
    } else if (totalGoals >= 2 && over25 > 0.55) {
      result.push({
        type: "positive",
        message: `Placar com ${totalGoals} gols combina com o perfil ofensivo do jogo (${(over25 * 100).toFixed(0)}% over 2.5).`,
        confidence: over25,
      });
    }

    // 3. BTTS insight
    const btts = aiPrediction.btts_yes_probability;
    if (btts) {
      if (homeScore > 0 && awayScore > 0 && btts > 0.55) {
        result.push({
          type: "positive",
          message: `Ambos marcando no seu palpite ✓ — combinação forte (${(btts * 100).toFixed(0)}% BTTS).`,
          confidence: btts,
        });
      } else if ((homeScore === 0 || awayScore === 0) && btts > 0.6) {
        result.push({
          type: "insight",
          message: `${(btts * 100).toFixed(0)}% de chance de ambos marcarem. Considere dar gols para os dois times.`,
          confidence: btts,
        });
      }
    }

    // 4. User profile tip
    if (userAccuracy && userAccuracy.totalPredictions >= 3) {
      const rate = userAccuracy.totalPredictions > 0
        ? (userAccuracy.correctPredictions / userAccuracy.totalPredictions) * 100
        : 0;

      if (rate >= 60) {
        result.push({
          type: "positive",
          message: `Sua taxa de acerto é ${rate.toFixed(0)}% — confie no seu instinto, você está em boa fase!`,
          confidence: rate / 100,
        });
      } else if (rate < 40 && userAccuracy.bestMarket) {
        result.push({
          type: "insight",
          message: `Dica: você acerta mais em "${userAccuracy.bestMarket}". Foque nos seus pontos fortes!`,
          confidence: 0.5,
        });
      }
    }

    return result.slice(0, 3); // Max 3 tips
  }, [aiPrediction, homeScore, awayScore, homeTeamName, awayTeamName, userAccuracy]);

  if (!aiPrediction || tips.length === 0) return null;

  const iconMap = {
    positive: WCCheckCircleIcon,
    warning: WCAlertIcon,
    insight: WCBrainIcon,
  };

  const colorMap = {
    positive: "border-green-500/30 bg-green-500/5",
    warning: "border-amber-500/30 bg-amber-500/5",
    insight: "border-primary/30 bg-primary/5",
  };

  const textColorMap = {
    positive: "text-green-400",
    warning: "text-amber-400",
    insight: "text-primary",
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-1">
        <WCSparklesIcon size={14} className="text-primary" />
        <span className="text-xs font-semibold text-primary uppercase tracking-wider">
          Coaching IA
        </span>
      </div>
      <AnimatePresence mode="popLayout">
        {tips.map((tip, i) => {
          const Icon = iconMap[tip.type];
          return (
            <motion.div
              key={`${tip.type}-${i}-${tip.message.slice(0, 20)}`}
              initial={{ opacity: 0, x: -10, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0, x: 10, height: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg border ${colorMap[tip.type]}`}
            >
              <Icon size={16} className={`${textColorMap[tip.type]} mt-0.5 shrink-0`} />
              <p className="text-xs text-foreground/80 leading-relaxed">{tip.message}</p>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default WorldCupPredictionCoaching;
