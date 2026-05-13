import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FavoriteButton } from "@/components/FavoriteButton";
import { InlineMatchAnalysis } from "@/components/InlineMatchAnalysis";
import { EyeIcon, ChartBarsIcon, CrownIcon } from "@/components/icons";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { MobileMatchSheet } from "./MobileMatchSheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { usePredictionResults } from "@/hooks/usePredictionResults";
import { PremiumDataIndicator, PremiumExtraStats } from "./PremiumMatchEnhancements";
import { filterActivePredictions } from "@/utils/predictionResolved";
import { MatchProbabilityBar } from "./MatchProbabilityBar";

interface EnhancedMatchCardProps {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamLogo: string;
  awayTeamLogo: string;
  league: string;
  time: string;
  status: "live" | "upcoming" | "finished";
  predictions: Array<{
    market: string;
    probability: number;
    trend: "up" | "down";
    odds?: number;
    decision?: string | null;
  }>;
  elapsed?: number | null;
  homeScore?: number;
  awayScore?: number;
  viewMode?: "collapsed" | "expanded";
}

export const EnhancedMatchCard = ({
  id,
  homeTeam,
  awayTeam,
  homeTeamLogo,
  awayTeamLogo,
  league,
  time,
  status,
  predictions,
  elapsed,
  homeScore = 0,
  awayScore = 0,
  viewMode = "collapsed",
}: EnhancedMatchCardProps) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const [isExpanded, setIsExpanded] = useState(viewMode === "expanded");
  const [sheetOpen, setSheetOpen] = useState(false);
  
  // Buscar/validar resultados persistidos para jogos finalizados
  const { 
    getResultByMarketName, 
    accuracyStats, 
    consolidatedPredictions,
    hasConsolidatedResults 
  } = usePredictionResults(id, status);
  
  // Usar predições consolidadas do banco para jogos finalizados, ou merge com props
  const predictionsWithResults = predictions.length > 0 
    ? predictions.map(pred => {
        const result = getResultByMarketName(pred.market);
        return {
          ...pred,
          isCorrect: result?.was_accurate ?? null
        };
      })
    : hasConsolidatedResults 
      ? consolidatedPredictions.map(p => ({
          market: p.market,
          probability: p.probability,
          trend: p.trend,
          isCorrect: p.isCorrect
        }))
      : [];

  // Para jogos AO VIVO, remover da lista as predições que já foram resolvidas
  // (acertaram ou erraram definitivamente). "O que for acertando vai saindo."
  // Em jogos finalizados, mantemos tudo para mostrar o histórico de acertos/erros.
  const visiblePredictions =
    status === "live"
      ? filterActivePredictions(predictionsWithResults, {
          status,
          homeScore,
          awayScore,
          elapsed: elapsed ?? null,
          homeTeamName: homeTeam,
          awayTeamName: awayTeam,
        })
      : predictionsWithResults;

  const topPrediction = predictions[0];
  const hasMultiplePredictions = predictions.length > 1;
  const hasAccess = user && (
    subscriptionStatus.subscribed || 
    subscriptionStatus.tier?.name === 'Premium' || 
    subscriptionStatus.tier?.name === 'Elite'
  );

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".favorite-button")) {
      return;
    }

    if (isMobile) {
      e.preventDefault();
      setSheetOpen(true);
    } else {
      navigate(`/match/${id}`);
    }
  };

  const toggleExpanded = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  return (
    <>
      <Card
        className={cn(
          "group relative transition-all duration-300 cursor-pointer w-full min-w-0",
          "animate-fade-in",
          // Enhanced hover effects - scale + shadow + border glow
          "hover:scale-[1.01] hover:shadow-lg active:scale-[0.99]",
          isExpanded
            ? "border-primary/50 shadow-lg shadow-primary/5"
            : "border-border hover:border-primary/40 hover:shadow-md",
          status === "live" && "border-destructive/30 hover:border-destructive/50"
        )}
        style={{ maxWidth: '100%', overflow: 'hidden' }}
        onClick={handleCardClick}
        onMouseEnter={() => !isMobile && setIsExpanded(true)}
        onMouseLeave={() => !isMobile && viewMode !== "expanded" && setIsExpanded(false)}
      >
        <div className={cn(
          "p-2 sm:p-2.5 md:p-3 space-y-1.5 sm:space-y-2 md:space-y-3 w-full min-w-0", 
          isExpanded && "p-2.5 sm:p-3 md:p-4 space-y-2 sm:space-y-3 md:space-y-4"
        )}>
          {/* Header - Always Visible */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 min-w-0 flex-1">
              <Badge
                variant={status === "live" ? "destructive" : "secondary"}
                className={cn(
                  "text-[10px] sm:text-xs shrink-0 px-1.5 sm:px-2 py-0 sm:py-0.5",
                  status === "live" && "animate-pulse"
                )}
              >
                {status === "live" && elapsed ? `${elapsed}'` : status === "upcoming" ? time : "Final"}
              </Badge>
              <span className="text-[10px] sm:text-xs text-muted-foreground truncate">
                {league}
              </span>
              {/* Premium Access Indicator */}
              {hasAccess && (
                <Badge variant="outline" className="text-[10px] bg-accent/10 border-accent/30 text-accent gap-0.5 shrink-0 hidden sm:flex px-1">
                  <CrownIcon className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
              {hasMultiplePredictions && (
                <Badge variant="outline" className="text-[10px] sm:text-xs px-1 sm:px-1.5">
                  +{predictions.length - 1}
                </Badge>
              )}
              <div className="favorite-button">
                <FavoriteButton matchId={id} size="sm" />
              </div>
            </div>
          </div>

          {/* Teams - Compact com animação */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 md:gap-4">
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 flex-1 min-w-0 group/team">
              <img 
                src={homeTeamLogo} 
                alt={homeTeam} 
                className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 object-contain transition-transform duration-200 group-hover/team:scale-110 shrink-0" 
                onError={(e) => e.currentTarget.classList.add("hidden")} 
              />
              <span className="font-semibold text-[11px] sm:text-xs md:text-sm truncate transition-colors duration-200 group-hover/team:text-primary">
                {homeTeam}
              </span>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 px-0.5 sm:px-1 md:px-2 shrink-0">
              {status !== "upcoming" ? (
                <>
                  <span className="text-sm sm:text-base md:text-lg font-bold tabular-nums">
                    {homeScore}
                  </span>
                  <span className="text-muted-foreground text-xs sm:text-sm">-</span>
                  <span className="text-sm sm:text-base md:text-lg font-bold tabular-nums">
                    {awayScore}
                  </span>
                </>
              ) : (
                <span className="text-muted-foreground text-[10px] sm:text-xs md:text-sm">vs</span>
              )}
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 flex-1 min-w-0 justify-end group/team">
              <span className="font-semibold text-[11px] sm:text-xs md:text-sm truncate transition-colors duration-200 group-hover/team:text-primary">
                {awayTeam}
              </span>
              <img 
                src={awayTeamLogo} 
                alt={awayTeam} 
                className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 object-contain transition-transform duration-200 group-hover/team:scale-110 shrink-0" 
                onError={(e) => e.currentTarget.classList.add("hidden")} 
              />
            </div>
          </div>

          {/* Premium Data Indicator - More data visible */}
          <div className="flex items-center justify-between">
            <PremiumDataIndicator 
              isPremium={!!hasAccess}
              extraMarkets={predictions.length}
              hasLiveOdds={status === "live"}
              hasHistorical={status !== "upcoming"}
            />
          </div>

          {/* Inline Analysis - com transição suave */}
          <div className={cn(
            "pt-1.5 sm:pt-2 border-t border-border transition-all duration-300",
            isExpanded && "pt-2 sm:pt-3"
          )}>
            <MatchProbabilityBar
              predictions={visiblePredictions.map(p => ({ market: p.market, probability: p.probability }))}
              homeTeam={homeTeam}
              awayTeam={awayTeam}
              className="mb-2 sm:mb-3"
              matchId={String(id)}
            />
            <InlineMatchAnalysis
              predictions={visiblePredictions.map(p => ({
                market: p.market,
                probability: p.probability,
                trend: p.trend,
                odds: p.odds,
                confidence: "Alta",
                justification: hasAccess ? "Análise baseada em estatísticas históricas e forma atual." : "",
                isPremium: false,
                isCorrect: p.isCorrect,
                liveStatus: (p as any).liveStatus,
                liveReason: (p as any).liveReason,
                decision: (p as any).decision,
              }))}
              matchId={id}
              compact={!isExpanded}
              showOnlyTop={hasAccess ? (isExpanded ? 8 : 4) : (isExpanded ? 5 : 2)}
              hasAccess={hasAccess}
              isFinished={status === "finished"}
            />
          </div>

          {/* Premium Extra Stats - More context */}
          {isExpanded && hasAccess && status !== "finished" && (
            <PremiumExtraStats
              isPremium={true}
              edgeValue={topPrediction ? (topPrediction.probability * 100 - (1 / (topPrediction.odds || 2)) * 100) : undefined}
              expectedValue={topPrediction?.odds ? (topPrediction.probability * topPrediction.odds - 1) : undefined}
              momentum={topPrediction?.probability >= 0.75 ? 'high' : topPrediction?.probability >= 0.5 ? 'neutral' : 'low'}
            />
          )}

          {/* Free user teaser for extra stats */}
          {isExpanded && !hasAccess && status !== "finished" && (
            <PremiumExtraStats isPremium={false} />
          )}

          {/* Expanded Content - Actions com animação */}
          {isExpanded && (
            <div className="space-y-2 animate-scale-in pt-3">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 hover-scale"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/match/${id}`);
                  }}
                >
                  <ChartBarsIcon className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.5} />
                  Análise
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  className="flex-1 hover-scale"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/match/${id}`);
                  }}
                >
                  <EyeIcon className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.5} />
                  Ver Mais
                </Button>
              </div>
            </div>
          )}

          {/* Expand/Collapse Hint */}
          {!isExpanded && hasMultiplePredictions && !isMobile && (
            <button
              onClick={toggleExpanded}
              className="w-full text-xs text-center text-primary/70 hover:text-primary transition-colors pt-1"
            >
              +{predictions.length - 1} mercados • Passe o mouse para expandir
            </button>
          )}
        </div>

        {/* Glow Effect */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none",
            isExpanded && "opacity-100"
          )}
        />
      </Card>

      {/* Mobile Sheet */}
      <MobileMatchSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        match={{
          id,
          homeTeam,
          awayTeam,
          homeTeamLogo,
          awayTeamLogo,
          league,
          time,
          status,
          predictions,
          homeScore,
          awayScore,
          elapsed,
          homeTeamName: homeTeam,
          awayTeamName: awayTeam,
        }}
      />
    </>
  );
};