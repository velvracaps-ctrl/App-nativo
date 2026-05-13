import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/FavoriteButton";
import { 
  TrendUpIcon, 
  TrendDownIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  TrophyIcon, 
  CrownIcon, 
  ChartBarsIcon, 
  ZapIcon 
} from "@/components/icons";
import { useNavigate } from "react-router-dom";
import { usePredictionResults } from "@/hooks/usePredictionResults";
import { cn } from "@/lib/utils";
import { MobileMatchSheet } from "./MobileMatchSheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { filterActivePredictions } from "@/utils/predictionResolved";

interface MatchCardProps {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamLogo: string;
  awayTeamLogo: string;
  league: string;
  time: string;
  date: string;
  status: "live" | "upcoming" | "finished";
  predictions: {
    market: string;
    probability: number;
    trend: "up" | "down";
  }[];
  elapsed?: number | null;
  period?: string | null;
  homeScore?: number;
  awayScore?: number;
  goalsHome?: any[];
  goalsAway?: any[];
  cardsHome?: any[];
  cardsAway?: any[];
}

export const MatchCard = ({
  id,
  homeTeam,
  awayTeam,
  homeTeamLogo,
  awayTeamLogo,
  league,
  date,
  time,
  status,
  predictions,
  elapsed,
  period,
  homeScore = 0,
  awayScore = 0,
  goalsHome = [],
  goalsAway = [],
  cardsHome = [],
  cardsAway = [],
}: MatchCardProps) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [sheetOpen, setSheetOpen] = useState(false);
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  
  const hasAccess = user && (
    subscriptionStatus.subscribed || 
    subscriptionStatus.tier?.name === 'Premium' || 
    subscriptionStatus.tier?.name === 'Elite'
  );

  const getPeriodLabel = () => {
    if (!period) return "";
    const labels: Record<string, string> = {
      "1T": "1º Tempo",
      "2T": "2º Tempo",
      HT: "Intervalo",
      ET: "Prorrogação",
      P: "Pênaltis",
    };
    return labels[period] || period;
  };

  const totalGoals = (goalsHome?.length || 0) + (goalsAway?.length || 0);
  const totalCards = (cardsHome?.length || 0) + (cardsAway?.length || 0);

  // Remover predições que já foram resolvidas (acertaram/erraram definitivamente)
  // para que "o que for acertando vá saindo da lista".
  const activePredictions = filterActivePredictions(predictions, {
    status,
    homeScore,
    awayScore,
    elapsed: elapsed ?? null,
    totalCards,
  });

  // Usar resultados consolidados do banco para jogos finalizados
  const { 
    consolidatedPredictions, 
    hasConsolidatedResults,
    accuracyStats 
  } = usePredictionResults(id, status);

  const getValidationIcon = (isCorrect: boolean | null | undefined) => {
    if (isCorrect === null || isCorrect === undefined) return null;
    return isCorrect ? (
      <CheckCircleIcon className="h-4 w-4 text-emerald-500" size={16} />
    ) : (
      <XCircleIcon className="h-4 w-4 text-destructive" size={16} />
    );
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Não navegar se clicou no botão de favorito
    if ((e.target as HTMLElement).closest(".favorite-button")) {
      return;
    }

    // Mobile: abrir sheet
    if (isMobile) {
      e.preventDefault();
      setSheetOpen(true);
    } else {
      // Desktop: navegar direto
      navigate(`/match/${id}`);
    }
  };

  return (
    <>
      <Card
        className={cn(
          "group relative overflow-hidden cursor-pointer rounded-2xl",
          "border border-white/[0.06] bg-gradient-to-b from-card to-card/85",
          "shadow-[0_1px_0_hsl(0_0%_100%/0.04)_inset,0_1px_2px_hsl(0_0%_0%/0.4),0_12px_32px_-16px_hsl(0_0%_0%/0.6)]",
          "transition-all duration-300 ease-out",
          "hover:border-primary/30 hover:-translate-y-0.5",
          "hover:shadow-[0_1px_0_hsl(0_0%_100%/0.05)_inset,0_2px_4px_hsl(0_0%_0%/0.45),0_20px_40px_-18px_hsl(var(--primary)/0.25)]",
          "animate-fade-in"
        )}
        onClick={handleCardClick}
      >
        {/* Top accent line on hover */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="p-4 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Badge
                  variant={status === "live" ? "default" : "secondary"}
                  className={
                    status === "live"
                      ? "bg-accent text-accent-foreground animate-pulse-glow"
                      : ""
                  }
                >
                  {status === "live" ? (
                    <span className="flex items-center gap-1">
                      AO VIVO
                      {elapsed && <span className="font-bold ml-1">{elapsed}'</span>}
                    </span>
                  ) : status === "finished" ? (
                    "FINALIZADO"
                  ) : (
                    time
                  )}
                </Badge>
                {status === "live" && period && (
                  <Badge variant="outline" className="text-xs">
                    {getPeriodLabel()}
                  </Badge>
                )}
                {status !== "live" && (
                  <span className="text-xs text-muted-foreground font-medium">{date}</span>
                )}
                {/* Premium Indicator */}
                {hasAccess && (
                  <Badge variant="outline" className="text-xs bg-accent/10 border-accent/30 text-accent gap-1">
                    <CrownIcon className="h-2.5 w-2.5" size={10} />
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{league}</span>
                {/* Premium data indicator */}
                {hasAccess && predictions.length > 3 && (
                  <span className="text-xs text-primary flex items-center gap-1">
                    <ChartBarsIcon className="h-2.5 w-2.5" size={10} />
                    {predictions.length} mercados
                  </span>
                )}
              </div>
            </div>
            <div onClick={(e) => e.stopPropagation()} className="favorite-button">
              <FavoriteButton matchId={id} />
            </div>
          </div>

          {/* Teams and Score - LADO A LADO */}
          <div className="space-y-3">
            <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center">
              {/* Time Casa */}
              <div className="flex flex-col items-center gap-2 text-center">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-gradient-to-br from-white/[0.06] to-white/[0.02] ring-1 ring-white/[0.05] shadow-[0_4px_12px_-4px_hsl(0_0%_0%/0.4)] transition-transform duration-300 group-hover:scale-105">
                  <img
                    src={homeTeamLogo}
                    alt={homeTeam}
                    className="w-12 h-12 object-contain peer"
                    onError={(e) => e.currentTarget.classList.add("hidden")}
                  />
                  <span className="text-sm font-bold hidden peer-[.hidden]:block">
                    {homeTeam.substring(0, 3).toUpperCase()}
                  </span>
                </div>
                <span className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-2">
                  {homeTeam}
                </span>
              </div>

              {/* Placar/VS */}
              <div className="flex flex-col items-center gap-1 px-4">
                {status === "live" || status === "finished" ? (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-bold tabular-nums text-gradient-primary drop-shadow-[0_0_12px_hsl(var(--primary)/0.35)]">{homeScore}</span>
                      <span className="text-2xl font-bold text-muted-foreground/60">:</span>
                      <span className="text-3xl font-bold tabular-nums text-gradient-primary drop-shadow-[0_0_12px_hsl(var(--primary)/0.35)]">{awayScore}</span>
                    </div>
                    {status === "finished" && (
                      <Badge variant="secondary" className="text-xs">
                        Final
                      </Badge>
                    )}
                  </>
                ) : (
                  <span className="text-2xl font-bold tracking-widest text-muted-foreground/50">VS</span>
                )}
              </div>

              {/* Time Fora */}
              <div className="flex flex-col items-center gap-2 text-center">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-gradient-to-br from-white/[0.06] to-white/[0.02] ring-1 ring-white/[0.05] shadow-[0_4px_12px_-4px_hsl(0_0%_0%/0.4)] transition-transform duration-300 group-hover:scale-105">
                  <img
                    src={awayTeamLogo}
                    alt={awayTeam}
                    className="w-12 h-12 object-contain peer"
                    onError={(e) => e.currentTarget.classList.add("hidden")}
                  />
                  <span className="text-sm font-bold hidden peer-[.hidden]:block">
                    {awayTeam.substring(0, 3).toUpperCase()}
                  </span>
                </div>
                <span className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-2">
                  {awayTeam}
                </span>
              </div>
            </div>

            {/* Live Match Events */}
            {status === "live" && (totalGoals > 0 || totalCards > 0) && (
              <div className="flex items-center justify-center gap-4 pt-2 border-t border-border/50 animate-fade-in">
                {totalGoals > 0 && (
                  <div className="flex items-center gap-1 text-xs text-primary">
                    <span>⚽</span>
                    <span className="font-bold">{totalGoals}</span>
                  </div>
                )}
                {totalCards > 0 && (
                  <div className="flex items-center gap-1 text-xs text-yellow-500">
                    <span>🟨</span>
                    <span className="font-bold">{totalCards}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Predictions */}
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-muted-foreground font-semibold flex items-center gap-1">
                {status === "finished" ? "RESULTADO DOS PALPITES" : "PRINCIPAIS MERCADOS"}
                {hasAccess && status !== "finished" && (
                  <ZapIcon className="h-3 w-3 text-accent" size={12} />
                )}
              </div>
              {status === "finished" && hasConsolidatedResults && (
                <Badge 
                  variant={accuracyStats.accuracy >= 60 ? "default" : "secondary"}
                  className="text-xs"
                >
                  <TrophyIcon className="h-3 w-3 mr-1" size={12} />
                  {accuracyStats.correct}/{accuracyStats.total} ({Math.round(accuracyStats.accuracy)}%)
                </Badge>
              )}
              {/* Premium shows more markets count */}
              {hasAccess && status !== "finished" && activePredictions.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{activePredictions.length - 3} mais
                </Badge>
              )}
            </div>
            {status === "finished" && hasConsolidatedResults ? (
              // Mostrar resultados consolidados do banco
              consolidatedPredictions.slice(0, 3).map((pred, idx) => (
                <div key={idx} className="space-y-1 animate-fade-in">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-foreground/90">{pred.market}</span>
                      {getValidationIcon(pred.isCorrect)}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {Math.round(pred.probability * 100)}%
                      </span>
                      <Badge
                        variant={pred.isCorrect ? "default" : "destructive"}
                        className="text-xs"
                      >
                        {pred.isCorrect ? "✓ Acertou" : "✗ Errou"}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))
            ) : status === "finished" && !hasConsolidatedResults ? (
              // Jogo finalizado sem resultados consolidados
              <div className="text-xs text-muted-foreground text-center py-2 opacity-60">
                <TrophyIcon className="h-3 w-3 inline mr-1" size={12} />
                Sem análise disponível
              </div>
            ) : (
              // Mostrar predições normais para pré-jogo e ao vivo
              <>
                {activePredictions.slice(0, hasAccess ? 5 : 3).map((pred, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-foreground/90">{pred.market}</span>
                        {pred.trend === "up" ? (
                          <TrendUpIcon className="h-3 w-3 text-primary" size={12} />
                        ) : (
                          <TrendDownIcon className="h-3 w-3 text-accent" size={12} />
                        )}
                      </div>
                      <span className="font-bold tabular-nums text-primary drop-shadow-[0_0_8px_hsl(var(--primary)/0.4)]">{Math.round(pred.probability * 100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-muted/60 rounded-full overflow-hidden shadow-[inset_0_1px_2px_hsl(0_0%_0%/0.2)]">
                      <div
                        className="h-full bg-gradient-to-r from-primary/70 via-primary to-primary rounded-full shadow-[0_0_8px_hsl(var(--primary)/0.5)] transition-all duration-700 ease-out"
                        style={{ width: `${pred.probability * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                {/* Free user sees limited markets with teaser */}
                {!hasAccess && activePredictions.length > 3 && (
                  <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground/60 pt-1">
                    <CrownIcon className="h-3 w-3" size={12} />
                    <span>+{activePredictions.length - 3} mercados no Premium</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* CTA Mobile */}
          {isMobile && (
            <div className="text-xs text-center text-primary/70 pt-2 border-t border-border/50">
              Toque para ver detalhes →
            </div>
          )}
        </div>

        {/* Hover effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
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
