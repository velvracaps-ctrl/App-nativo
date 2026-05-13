import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { WorldCupPrediction, WorldCupAIPrediction } from "@/hooks/useWorldCup";
import {
  WCBrainIcon,
  WCCheckCircleIcon,
  WCXCircleIcon,
  WCTargetIcon,
  WCTrendUpIcon,
  WCSparklesIcon,
  WorldCupTrophyIcon,
  WCZapIcon,
} from "@/components/icons";

interface PostGameAnalysisProps {
  homeTeamName: string;
  awayTeamName: string;
  actualHomeScore: number;
  actualAwayScore: number;
  userPrediction?: WorldCupPrediction | null;
  aiPrediction?: WorldCupAIPrediction | null;
}

export const WorldCupPostGameAnalysis = ({
  homeTeamName,
  awayTeamName,
  actualHomeScore,
  actualAwayScore,
  userPrediction,
  aiPrediction,
}: PostGameAnalysisProps) => {
  if (!userPrediction && !aiPrediction) return null;

  const actualResult =
    actualHomeScore > actualAwayScore ? "home" : actualAwayScore > actualHomeScore ? "away" : "draw";
  const actualTotalGoals = actualHomeScore + actualAwayScore;

  // User analysis
  const userResult = userPrediction
    ? userPrediction.home_score > userPrediction.away_score
      ? "home"
      : userPrediction.away_score > userPrediction.home_score
      ? "away"
      : "draw"
    : null;
  const userGotResult = userResult === actualResult;
  const userGotExact =
    userPrediction?.home_score === actualHomeScore &&
    userPrediction?.away_score === actualAwayScore;
  const userTotalGoals = userPrediction
    ? userPrediction.home_score + userPrediction.away_score
    : 0;

  // AI analysis
  const aiTopResult = aiPrediction
    ? aiPrediction.home_win_probability >= aiPrediction.away_win_probability &&
      aiPrediction.home_win_probability >= aiPrediction.draw_probability
      ? "home"
      : aiPrediction.away_win_probability >= aiPrediction.draw_probability
      ? "away"
      : "draw"
    : null;
  const aiGotResult = aiTopResult === actualResult;

  // Generate learning tips
  const tips: string[] = [];
  if (userPrediction) {
    if (userGotExact) {
      tips.push("🎯 Placar exato! Você está com uma leitura excepcional.");
    } else if (userGotResult && !userGotExact) {
      tips.push("Resultado certo! Para acertar o placar, observe a média de gols das seleções.");
    } else if (!userGotResult) {
      if (actualResult === "draw" && userResult !== "draw") {
        tips.push("Empates são comuns na fase de grupos da Copa. Considere-os mais nos próximos jogos.");
      }
      if (Math.abs(userTotalGoals - actualTotalGoals) >= 2) {
        tips.push(`O jogo teve ${actualTotalGoals} gol(s), você previu ${userTotalGoals}. Calibre a expectativa de gols.`);
      }
      if (aiGotResult && !userGotResult) {
        tips.push("A IA acertou este resultado — consultar a análise antes pode ajudar na calibração.");
      }
    }
  }

  const resultLabels: Record<string, string> = {
    home: homeTeamName,
    away: awayTeamName,
    draw: "Empate",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="p-4 space-y-4 border-border/50 bg-gradient-to-br from-background to-muted/30">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <WCTargetIcon size={18} className="text-primary" />
            <span className="font-semibold text-sm">Análise Pós-Jogo</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            {actualHomeScore} - {actualAwayScore}
          </Badge>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-3 gap-2 text-center">
          {/* User */}
          <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Seu Palpite</p>
            {userPrediction ? (
              <>
                <p className="text-lg font-bold tabular-nums">
                  {userPrediction.home_score} - {userPrediction.away_score}
                </p>
                {userGotExact ? (
                  <Badge className="mt-1 bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px]">
                    <WorldCupTrophyIcon size={10} className="mr-0.5" />
                    Exato!
                  </Badge>
                ) : userGotResult ? (
                  <Badge className="mt-1 bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
                    <WCCheckCircleIcon size={10} className="mr-0.5" />
                    Acertou
                  </Badge>
                ) : (
                  <Badge className="mt-1 bg-destructive/20 text-destructive border-destructive/30 text-[10px]">
                    <WCXCircleIcon size={10} className="mr-0.5" />
                    Errou
                  </Badge>
                )}
              </>
            ) : (
              <p className="text-xs text-muted-foreground mt-2">Sem palpite</p>
            )}
          </div>

          {/* Actual */}
          <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
            <p className="text-[10px] text-primary uppercase tracking-wider mb-1">Resultado</p>
            <p className="text-lg font-bold tabular-nums text-primary">
              {actualHomeScore} - {actualAwayScore}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">{resultLabels[actualResult]}</p>
          </div>

          {/* AI */}
          <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Palpite IA</p>
            {aiPrediction ? (
              <>
                <p className="text-lg font-bold tabular-nums">
                  {aiGotResult ? resultLabels[aiTopResult!] : resultLabels[aiTopResult!]}
                </p>
                {aiGotResult ? (
                  <Badge className="mt-1 bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
                    <WCCheckCircleIcon size={10} className="mr-0.5" />
                    Acertou
                  </Badge>
                ) : (
                  <Badge className="mt-1 bg-destructive/20 text-destructive border-destructive/30 text-[10px]">
                    <WCXCircleIcon size={10} className="mr-0.5" />
                    Errou
                  </Badge>
                )}
              </>
            ) : (
              <p className="text-xs text-muted-foreground mt-2">Sem análise</p>
            )}
          </div>
        </div>

        {/* Points earned */}
        {userPrediction && userPrediction.points_earned !== null && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-center gap-2">
              <WCZapIcon size={16} className="text-amber-400" />
              <span className="text-sm font-medium">Pontos ganhos</span>
            </div>
            <span className="text-lg font-bold text-amber-400">+{userPrediction.points_earned}</span>
          </div>
        )}

        {/* Learning Tips */}
        {tips.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <WCSparklesIcon size={14} className="text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Dicas para melhorar
              </span>
            </div>
            {tips.map((tip, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
                className="flex items-start gap-2 p-2.5 rounded-lg bg-primary/5 border border-primary/20"
              >
                <WCBrainIcon size={14} className="text-primary mt-0.5 shrink-0" />
                <p className="text-xs text-foreground/80 leading-relaxed">{tip}</p>
              </motion.div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default WorldCupPostGameAnalysis;
