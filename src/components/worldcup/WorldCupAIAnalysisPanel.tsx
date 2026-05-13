import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useWorldCupMatches, useWorldCupAIPredictions, WorldCupAIPrediction } from "@/hooks/useWorldCup";
import {
  WCBrainIcon,
  WCSparklesIcon,
  WorldCupTrophyIcon,
  WCChevronRightIcon,
  WCZapIcon,
  WCTargetIcon,
  WCTrendUpIcon,
  WCAlertIcon,
} from "@/components/icons";

const confidenceConfig = {
  very_high: { 
    label: "Muito Alta", 
    color: "bg-green-500", 
    textColor: "text-green-400",
    Icon: WCZapIcon 
  },
  high: { 
    label: "Alta", 
    color: "bg-emerald-500", 
    textColor: "text-emerald-400",
    Icon: WCTrendUpIcon 
  },
  medium: { 
    label: "Média", 
    color: "bg-amber-500", 
    textColor: "text-amber-400",
    Icon: WCTargetIcon 
  },
  low: { 
    label: "Baixa", 
    color: "bg-orange-500", 
    textColor: "text-orange-400",
    Icon: WCAlertIcon 
  },
};

export const WorldCupAIAnalysisPanel = () => {
  const { data: matches, isLoading: loadingMatches } = useWorldCupMatches();
  const matchIds = matches?.map(m => m.id) || [];
  const { data: predictions, isLoading: loadingPredictions } = useWorldCupAIPredictions(matchIds);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const isLoading = loadingMatches || loadingPredictions;

  if (isLoading) {
    return (
      <Card className="p-4 space-y-4 bg-black/40 border-amber-500/20">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-6 rounded-full bg-amber-500/20" />
          <Skeleton className="h-5 w-40 bg-amber-500/20" />
        </div>
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-24 w-full bg-amber-500/10" />
        ))}
      </Card>
    );
  }

  // Group predictions by match
  const predictionsByMatch = predictions?.reduce((acc, pred) => {
    acc[pred.match_id] = pred;
    return acc;
  }, {} as Record<string, WorldCupAIPrediction>) || {};

  // Get matches with predictions
  const matchesWithPredictions = matches?.filter(m => predictionsByMatch[m.id]) || [];

  if (matchesWithPredictions.length === 0) {
    return (
      <Card className="p-6 bg-black/40 border-amber-500/20 text-center">
        <WCBrainIcon size={48} className="text-amber-400/50 mx-auto mb-3" />
        <h3 className="font-semibold text-white mb-2">Análise IA da Copa</h3>
        <p className="text-sm text-gray-400">
          As análises inteligentes estarão disponíveis assim que os jogos da Copa forem confirmados.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-4 bg-black/40 border-amber-500/20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center"
          >
            <WCBrainIcon size={16} className="text-white" />
          </motion.div>
          <div>
            <h3 className="font-semibold text-white flex items-center gap-1">
              Análise IA Premium
              <WCSparklesIcon size={16} className="text-amber-400" />
            </h3>
            <p className="text-xs text-gray-400">{matchesWithPredictions.length} jogos analisados</p>
          </div>
        </div>
        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
          <WorldCupTrophyIcon size={12} className="mr-1" />
          Copa 2026
        </Badge>
      </div>

      {/* Predictions List */}
      <div className="space-y-3">
        {matchesWithPredictions.slice(0, 5).map((match) => {
          const pred = predictionsByMatch[match.id];
          const config = confidenceConfig[pred.confidence_level];
          const ConfidenceIcon = config.Icon;
          const isExpanded = expandedId === match.id;

          return (
            <motion.div
              key={match.id}
              layout
              className="rounded-lg bg-white/5 border border-white/10 overflow-hidden"
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : match.id)}
                className="w-full p-3 flex items-center justify-between hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{match.home_team?.flag_emoji}</span>
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">
                      {match.home_team?.code} vs {match.away_team?.code}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(match.match_date).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <span className="text-lg">{match.away_team?.flag_emoji}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`${config.textColor} border-current`}>
                    <ConfidenceIcon size={12} className="mr-1" />
                    {(pred.recommended_bet_probability * 100).toFixed(0)}%
                  </Badge>
                  <WCChevronRightIcon size={16} className={`text-gray-400 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                </div>
              </button>

              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-3 pb-3 space-y-3 border-t border-white/10"
                >
                  {/* Recommended Bet */}
                  <div className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-amber-400 mb-1">Palpite Recomendado</p>
                        <p className="font-bold text-white">{pred.recommended_bet}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-amber-400">
                          {(pred.recommended_bet_probability * 100).toFixed(0)}%
                        </p>
                        {pred.recommended_bet_odds && (
                          <p className="text-xs text-gray-400">Odd: {pred.recommended_bet_odds.toFixed(2)}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Probabilities */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded bg-white/5">
                      <p className="text-xs text-gray-400">{match.home_team?.code}</p>
                      <p className="font-bold text-white">{(pred.home_win_probability * 100).toFixed(0)}%</p>
                    </div>
                    <div className="p-2 rounded bg-white/5">
                      <p className="text-xs text-gray-400">Empate</p>
                      <p className="font-bold text-white">{(pred.draw_probability * 100).toFixed(0)}%</p>
                    </div>
                    <div className="p-2 rounded bg-white/5">
                      <p className="text-xs text-gray-400">{match.away_team?.code}</p>
                      <p className="font-bold text-white">{(pred.away_win_probability * 100).toFixed(0)}%</p>
                    </div>
                  </div>

                  {/* Summary */}
                  {pred.analysis_summary && (
                    <p className="text-sm text-gray-300 p-2 bg-white/5 rounded">
                      {pred.analysis_summary}
                    </p>
                  )}

                  {/* Key Factors */}
                  {pred.key_factors && pred.key_factors.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {pred.key_factors.map((factor, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs text-gray-400 border-gray-600">
                          {factor}
                        </Badge>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {matchesWithPredictions.length > 5 && (
        <Button variant="outline" className="w-full border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
          Ver todas as {matchesWithPredictions.length} análises
        </Button>
      )}
    </Card>
  );
};

export default WorldCupAIAnalysisPanel;