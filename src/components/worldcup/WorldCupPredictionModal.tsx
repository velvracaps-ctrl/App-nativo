import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useSubmitPrediction, useWorldCupAIPrediction, useWorldCupUserPredictions } from "@/hooks/useWorldCup";
import {
  WorldCupTrophyIcon,
  WCCoinsIcon,
  WCBrainIcon,
  WCSparklesIcon,
  WCLoaderIcon,
  WCCheckCircleIcon,
  WCPlusIcon,
  WCMinusIcon,
} from "@/components/icons";
import { WorldCupPredictionCoaching } from "./WorldCupPredictionCoaching";

interface Team {
  name: string;
  flag: string;
  code: string;
}

interface MatchData {
  id: string;
  homeTeam: Team;
  awayTeam: Team;
  date: string;
  time: string;
  stage: string;
  group?: string;
}

interface WorldCupPredictionModalProps {
  match: MatchData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userCoins?: number;
}

const confidenceLabels = {
  very_high: "Muito Alta",
  high: "Alta",
  medium: "Média",
  low: "Baixa",
};

const confidenceColors = {
  very_high: "bg-green-500/20 text-green-400 border-green-500/30",
  high: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-orange-500/20 text-orange-400 border-orange-500/30",
};

export const WorldCupPredictionModal = ({
  match,
  open,
  onOpenChange,
  userCoins = 1000,
}: WorldCupPredictionModalProps) => {
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [coinsWagered, setCoinsWagered] = useState(100);
  const submitPrediction = useSubmitPrediction();
  const { data: userPredictions } = useWorldCupUserPredictions();
  
  // Fetch AI prediction for this match
  const { data: aiPrediction, isLoading: loadingAI } = useWorldCupAIPrediction(open ? match?.id || null : null);

  // Calculate user accuracy for coaching
  const userAccuracy = (() => {
    if (!userPredictions) return undefined;
    const finished = userPredictions.filter(p => p.is_correct !== null);
    if (finished.length < 2) return undefined;
    return {
      totalPredictions: finished.length,
      correctPredictions: finished.filter(p => p.is_correct).length,
      bestMarket: null,
      worstMarket: null,
    };
  })();

  // Reset state when match changes
  useEffect(() => {
    setHomeScore(0);
    setAwayScore(0);
    setCoinsWagered(100);
  }, [match?.id]);

  const handleSubmit = () => {
    if (!match) return;

    submitPrediction.mutate(
      {
        match_id: match.id,
        home_score: homeScore,
        away_score: awayScore,
        coins_wagered: coinsWagered,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setHomeScore(0);
          setAwayScore(0);
          setCoinsWagered(100);
        },
      }
    );
  };

  const adjustScore = (team: "home" | "away", delta: number) => {
    if (team === "home") {
      setHomeScore(Math.max(0, Math.min(10, homeScore + delta)));
    } else {
      setAwayScore(Math.max(0, Math.min(10, awayScore + delta)));
    }
  };

  // Suggest score based on AI prediction
  const suggestScore = () => {
    if (!aiPrediction) return;
    
    // Simple logic based on probabilities
    const homeWinProb = aiPrediction.home_win_probability;
    const awayWinProb = aiPrediction.away_win_probability;
    const over25Prob = aiPrediction.over_25_probability || 0.45;
    
    if (homeWinProb > 0.5) {
      // Home wins
      if (over25Prob > 0.5) {
        setHomeScore(2);
        setAwayScore(1);
      } else {
        setHomeScore(1);
        setAwayScore(0);
      }
    } else if (awayWinProb > 0.5) {
      // Away wins
      if (over25Prob > 0.5) {
        setHomeScore(1);
        setAwayScore(2);
      } else {
        setHomeScore(0);
        setAwayScore(1);
      }
    } else {
      // Draw
      if (over25Prob > 0.5) {
        setHomeScore(1);
        setAwayScore(1);
      } else {
        setHomeScore(0);
        setAwayScore(0);
      }
    }
  };

  if (!match) return null;

  // Calculate potential points
  const basePoints = 10;
  const exactBonus = 20;
  const potentialPoints = basePoints + (homeScore === awayScore ? 5 : 0);

  // Check if user prediction matches AI
  const matchesAI = aiPrediction && (
    (homeScore > awayScore && aiPrediction.home_win_probability > aiPrediction.away_win_probability && aiPrediction.home_win_probability > aiPrediction.draw_probability) ||
    (awayScore > homeScore && aiPrediction.away_win_probability > aiPrediction.home_win_probability && aiPrediction.away_win_probability > aiPrediction.draw_probability) ||
    (homeScore === awayScore && aiPrediction.draw_probability > aiPrediction.home_win_probability && aiPrediction.draw_probability > aiPrediction.away_win_probability)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-card border-border/50 max-h-[90vh] overflow-y-auto">
        {/* Header with gradient */}
        <div className="relative bg-gradient-to-br from-primary/20 via-primary/10 to-amber-500/20 p-6 border-b border-border/50">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl" />
          <DialogHeader className="relative z-10">
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <WorldCupTrophyIcon size={20} className="text-amber-500" />
              Fazer Palpite
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {match.stage === "groups" ? `Grupo ${match.group}` : match.stage} • {match.date} às {match.time}
            </p>
          </DialogHeader>
        </div>

        {/* AI Suggestion */}
        {aiPrediction && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-6 mt-4 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <WCBrainIcon size={20} className="text-primary" />
                <span className="font-medium text-sm">Sugestão IA</span>
              </div>
              <Badge 
                variant="outline" 
                className={`text-xs ${confidenceColors[aiPrediction.confidence_level]}`}
              >
                {confidenceLabels[aiPrediction.confidence_level]}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Palpite recomendado:</span>
                <span className="font-semibold text-primary">{aiPrediction.recommended_bet}</span>
              </div>
              
              {/* Quick probabilities */}
              <div className="grid grid-cols-3 gap-2 mt-3">
                <div className="text-center p-2 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground">{match.homeTeam.code}</p>
                  <p className="font-bold text-sm">{(aiPrediction.home_win_probability * 100).toFixed(0)}%</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground">Empate</p>
                  <p className="font-bold text-sm">{(aiPrediction.draw_probability * 100).toFixed(0)}%</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground">{match.awayTeam.code}</p>
                  <p className="font-bold text-sm">{(aiPrediction.away_win_probability * 100).toFixed(0)}%</p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2 gap-2"
                onClick={suggestScore}
              >
                <WCSparklesIcon size={16} />
                Usar sugestão da IA
              </Button>
            </div>
          </motion.div>
        )}

        {loadingAI && (
          <div className="mx-6 mt-4 p-4 rounded-xl bg-muted/30 border flex items-center justify-center gap-2">
            <WCLoaderIcon size={16} className="text-primary" />
            <span className="text-sm text-muted-foreground">Carregando análise IA...</span>
          </div>
        )}

        {/* Score Selection */}
        <div className="p-6 space-y-6">
          {/* Teams and Score */}
          <div className="flex items-center justify-between gap-4">
            {/* Home Team */}
            <motion.div 
              className="flex-1 text-center"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <motion.div 
                className="text-5xl mb-2"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                {match.homeTeam.flag}
              </motion.div>
              <p className="font-semibold text-foreground text-sm">{match.homeTeam.name}</p>
              <p className="text-xs text-muted-foreground">{match.homeTeam.code}</p>
            </motion.div>

            {/* Score Controls */}
            <div className="flex items-center gap-3">
              {/* Home Score */}
              <div className="flex flex-col items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => adjustScore("home", 1)}
                >
                  <WCPlusIcon size={16} />
                </Button>
                <motion.div
                  key={homeScore}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-4xl font-bold text-foreground tabular-nums w-12 text-center"
                >
                  {homeScore}
                </motion.div>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => adjustScore("home", -1)}
                  disabled={homeScore === 0}
                >
                  <WCMinusIcon size={16} />
                </Button>
              </div>

              <span className="text-2xl font-bold text-muted-foreground">:</span>

              {/* Away Score */}
              <div className="flex flex-col items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => adjustScore("away", 1)}
                >
                  <WCPlusIcon size={16} />
                </Button>
                <motion.div
                  key={awayScore}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-4xl font-bold text-foreground tabular-nums w-12 text-center"
                >
                  {awayScore}
                </motion.div>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => adjustScore("away", -1)}
                  disabled={awayScore === 0}
                >
                  <WCMinusIcon size={16} />
                </Button>
              </div>
            </div>

            {/* Away Team */}
            <motion.div 
              className="flex-1 text-center"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <motion.div 
                className="text-5xl mb-2"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                {match.awayTeam.flag}
              </motion.div>
              <p className="font-semibold text-foreground text-sm">{match.awayTeam.name}</p>
              <p className="text-xs text-muted-foreground">{match.awayTeam.code}</p>
            </motion.div>
          </div>

          {/* AI Coaching Tips */}
          {aiPrediction && (
            <WorldCupPredictionCoaching
              aiPrediction={aiPrediction}
              homeScore={homeScore}
              awayScore={awayScore}
              homeTeamName={match.homeTeam.name}
              awayTeamName={match.awayTeam.name}
              userAccuracy={userAccuracy}
            />
          )}

          {/* Coins Wager */}
          <motion.div 
            className="space-y-3 p-4 rounded-xl bg-muted/30 border border-border/50"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <WCCoinsIcon size={16} className="text-amber-500" />
                <span className="text-sm font-medium text-foreground">Moedas apostadas</span>
              </div>
              <span className="text-lg font-bold text-amber-500">{coinsWagered}</span>
            </div>
            <Slider
              value={[coinsWagered]}
              onValueChange={(value) => setCoinsWagered(value[0])}
              min={10}
              max={Math.min(userCoins, 500)}
              step={10}
              className="py-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>10</span>
              <span>Saldo: {userCoins.toLocaleString()}</span>
              <span>{Math.min(userCoins, 500)}</span>
            </div>
          </motion.div>

          {/* Points Preview */}
          <motion.div 
            className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2">
              <WCSparklesIcon size={16} className="text-primary" />
              <span className="text-sm text-foreground">Pontos potenciais</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-primary">{potentialPoints}</span>
              <span className="text-xs text-muted-foreground ml-1">
                (+{exactBonus} se exato)
              </span>
            </div>
          </motion.div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-base font-semibold"
              onClick={handleSubmit}
              disabled={submitPrediction.isPending}
            >
              {submitPrediction.isPending ? (
                <span className="flex items-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    ⚽
                  </motion.div>
                  Salvando...
                </span>
              ) : (
                <>
                  Confirmar Palpite
                  <WorldCupTrophyIcon size={16} className="ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
