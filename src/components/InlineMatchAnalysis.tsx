import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BrainIcon, 
  TrendUpIcon, 
  ShieldIcon, 
  AccuracyTargetIcon, 
  SparkleIcon, 
  CrownIcon, 
  LockIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  TrophyIcon 
} from "@/components/icons";
import { Eye } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { InfoDisclosure } from "@/components/native";

interface Prediction {
  market: string;
  probability: number;
  trend: "up" | "down";
  odds?: number;
  confidence?: string;
  justification?: string;
  isPremium?: boolean;
  isCorrect?: boolean | null; // Para jogos finalizados
  liveStatus?: "active" | "resolved" | "observing";
  liveReason?: string;
  /**
   * Decisão final do Painel Multi-IA.
   * Quando = "aguardar_ao_vivo" o card também entra em modo "Em observação",
   * mesmo antes do jogo começar.
   */
  decision?: string | null;
}

interface InlineMatchAnalysisProps {
  predictions: Prediction[];
  matchId: string;
  compact?: boolean;
  showOnlyTop?: number;
  hasAccess?: boolean;
  isFinished?: boolean;
}

export const InlineMatchAnalysis = ({
  predictions,
  matchId,
  compact = false,
  showOnlyTop = 3,
  hasAccess = false,
  isFinished = false,
}: InlineMatchAnalysisProps) => {
  const navigate = useNavigate();
  const displayPredictions = predictions.slice(0, showOnlyTop);
  
  // Calcular estatísticas de acerto para jogos finalizados
  const validatedPredictions = predictions.filter(p => p.isCorrect !== null && p.isCorrect !== undefined);
  const correctPredictions = validatedPredictions.filter(p => p.isCorrect === true);
  const accuracy = validatedPredictions.length > 0 
    ? Math.round((correctPredictions.length / validatedPredictions.length) * 100) 
    : 0;

  if (predictions.length === 0) {
    // Para jogos finalizados sem predições, mostrar mensagem clara
    if (isFinished) {
      return (
        <div className="text-xs text-muted-foreground text-center py-2 opacity-60">
          <TrophyIcon className="h-3 w-3 inline mr-1" />
          Sem análise disponível
        </div>
      );
    }
    // Para jogos não finalizados, indicar que análise está sendo gerada
    return (
      <div className="text-xs text-muted-foreground text-center py-2">
        <BrainIcon className="h-3 w-3 inline mr-1 animate-pulse" />
        Gerando análise...
      </div>
    );
  }

  const topPrediction = predictions[0];
  const shouldBlur = topPrediction?.isPremium && !hasAccess;

  if (compact) {
    return (
      // Container com overflow controlado para evitar scroll horizontal no mobile
      <div className="space-y-1 sm:space-y-1.5 md:space-y-2 w-full max-w-full overflow-hidden">
        {/* Header para jogos finalizados com estatísticas */}
        {isFinished && validatedPredictions.length > 0 && (
          <div className="flex items-center justify-between p-1.5 sm:p-2 rounded bg-muted/50 border border-border">
            <div className="flex items-center gap-1 sm:gap-2">
              <TrophyIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-primary" />
              <span className="text-[10px] sm:text-xs font-semibold">RESULTADOS</span>
            </div>
            <Badge 
              variant={accuracy >= 60 ? "default" : "secondary"}
              className="text-[10px] sm:text-xs px-1 sm:px-1.5"
            >
              {correctPredictions.length}/{validatedPredictions.length} ({accuracy}%)
            </Badge>
          </div>
        )}
        
        {displayPredictions.map((pred, idx) => {
          const isBlurred = pred.isPremium && !hasAccess;
          const showResult = isFinished && pred.isCorrect !== null && pred.isCorrect !== undefined;
          const isObserving =
            !isFinished &&
            (pred.liveStatus === "observing" ||
              pred.decision === "aguardar_ao_vivo");

          const pct = Math.round(pred.probability * 100);
          const stateLabel = showResult
            ? pred.isCorrect ? "Acertou" : "Errou"
            : isObserving ? "Em observação" : `${pct}% de confiança`;
          const description = pred.justification || pred.liveReason || stateLabel;
          
          return (
            <div
              key={idx}
              className={cn(
                "relative group",
                isBlurred && "filter blur-[2px] pointer-events-none"
              )}
            >
              <InfoDisclosure
                title={pred.market}
                description={stateLabel}
                triggerLabel={`${pred.market} — ${stateLabel}`}
                body={
                  <div className="space-y-3">
                    {pred.confidence && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Confiança</span>
                        <span className="font-semibold">{pred.confidence}</span>
                      </div>
                    )}
                    {pred.odds && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Odd</span>
                        <span className="font-semibold tabular-nums">{pred.odds.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Probabilidade</span>
                      <span className="font-semibold tabular-nums">{pct}%</span>
                    </div>
                    {description && description !== stateLabel && (
                      <p className="text-xs text-muted-foreground border-l-2 border-primary/30 pl-2 leading-relaxed">
                        {description}
                      </p>
                    )}
                  </div>
                }
                ctaLabel="Ver análise completa"
                ctaHref={`/match/${matchId}`}
              >
              <div className={cn(
                "flex items-center justify-between gap-1 sm:gap-2 p-1.5 sm:p-2 rounded-md transition-colors w-full max-w-full overflow-hidden cursor-pointer",
                showResult && pred.isCorrect 
                  ? "liquid-glass-row-success" 
                  : showResult && !pred.isCorrect 
                    ? "liquid-glass-row-danger"
                    : isObserving
                      ? "liquid-glass-row opacity-80"
                      : "liquid-glass-row hover:border-primary/30"
              )}>
                <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
                  {showResult ? (
                    pred.isCorrect ? (
                      <CheckCircleIcon className="h-3 w-3 sm:h-4 sm:w-4 text-primary shrink-0" />
                    ) : (
                      <XCircleIcon className="h-3 w-3 sm:h-4 sm:w-4 text-destructive shrink-0" />
                    )
                  ) : isObserving ? (
                    <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground shrink-0 animate-pulse" />
                  ) : (
                    <div className={cn(
                      "h-1 w-1 sm:h-1.5 sm:w-1.5 rounded-full animate-pulse shrink-0",
                      pred.probability >= 0.85 ? "bg-primary" :
                      pred.probability >= 0.70 ? "bg-secondary" :
                      "bg-accent"
                    )} />
                  )}
                  <span className={cn(
                    "text-[10px] sm:text-xs font-medium truncate",
                    isObserving && "text-muted-foreground"
                  )}>{pred.market}</span>
                  {pred.isPremium && (
                    <CrownIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-accent shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {showResult ? (
                    <Badge
                      variant={pred.isCorrect ? "default" : "destructive"}
                      className="text-[10px] sm:text-xs px-1 sm:px-1.5"
                    >
                      {pred.isCorrect ? "✓" : "✗"}
                    </Badge>
                  ) : isObserving ? (
                    <TooltipProvider delayDuration={150}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge
                            variant="outline"
                            className="text-[10px] sm:text-xs px-1 sm:px-1.5 border-muted-foreground/30 text-muted-foreground gap-0.5"
                          >
                            <Eye className="h-2.5 w-2.5" />
                            Em observação
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs max-w-[200px]">
                          {pred.liveReason || "Aguardando dados ao vivo para validar"}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ) : (
                    <>
                      {pred.odds && (
                        <span className="text-[10px] sm:text-xs text-muted-foreground hidden sm:inline">{pred.odds.toFixed(2)}</span>
                      )}
                      <Badge
                        variant={pred.probability >= 0.85 ? "default" : "secondary"}
                        className="text-[10px] sm:text-xs px-1 sm:px-1.5"
                      >
                        {Math.round(pred.probability * 100)}%
                      </Badge>
                    </>
                  )}
                </div>
              </div>
              </InfoDisclosure>
              
              {isBlurred && (
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-card/80 backdrop-blur-[1px] rounded">
                  <LockIcon className="h-3 w-3 text-accent" />
                </div>
              )}
            </div>
          );
        })}
        
        {predictions.length > showOnlyTop && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-[10px] sm:text-xs h-6 sm:h-7"
            onClick={() => navigate(`/match/${matchId}`)}
          >
            +{predictions.length - showOnlyTop} • Ver tudo
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 w-full max-w-full overflow-hidden">
      {/* AI Analysis Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            "p-1.5 rounded-full",
            isFinished ? "bg-muted" : "bg-primary/10"
          )}>
            {isFinished ? (
              <TrophyIcon className="h-3.5 w-3.5 text-primary" />
            ) : (
              <BrainIcon className="h-3.5 w-3.5 text-primary" />
            )}
          </div>
          <span className="text-xs font-semibold text-muted-foreground">
            {isFinished ? "RESULTADOS" : "ANÁLISE IA"}
          </span>
        </div>
        {isFinished && validatedPredictions.length > 0 ? (
          <Badge 
            variant={accuracy >= 60 ? "default" : "secondary"}
            className="text-xs"
          >
            {correctPredictions.length}/{validatedPredictions.length} acertos ({accuracy}%)
          </Badge>
        ) : (
          <Badge variant="outline" className="text-xs">
            <SparkleIcon className="h-3 w-3 mr-1" />
            {predictions.length} mercados
          </Badge>
        )}
      </div>

      {/* Top Prediction - Highlighted */}
      {topPrediction && (
        <Card className={cn(
          "p-3 border-2 relative overflow-hidden",
          isFinished && topPrediction.isCorrect !== null
            ? topPrediction.isCorrect 
              ? "border-primary/50 bg-primary/10"
              : "border-destructive/50 bg-destructive/10"
            : topPrediction.probability >= 0.85 
              ? "border-primary/50 bg-primary/5" 
              : "border-secondary/50 bg-secondary/5",
          shouldBlur && "filter blur-[3px]"
        )}>
          {shouldBlur && (
            <div className="absolute inset-0 flex items-center justify-center z-20 bg-card/90 backdrop-blur-[2px]">
              <div className="text-center space-y-2">
                <CrownIcon className="h-6 w-6 text-accent mx-auto" />
                <p className="text-xs font-semibold">Premium</p>
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {isFinished && topPrediction.isCorrect !== null ? (
                  topPrediction.isCorrect ? (
                    <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                  ) : (
                    <XCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-destructive shrink-0" />
                  )
                ) : (
                  <AccuracyTargetIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary shrink-0" />
                )}
                <span className="font-semibold text-xs sm:text-sm truncate">{topPrediction.market}</span>
              </div>
              {isFinished && topPrediction.isCorrect !== null ? (
                <Badge 
                  variant={topPrediction.isCorrect ? "default" : "destructive"}
                  className="text-xs shrink-0"
                >
                  {topPrediction.isCorrect ? "✓ ACERTOU" : "✗ ERROU"}
                </Badge>
              ) : topPrediction.isPremium ? (
                <Badge variant="secondary" className="text-xs bg-accent/20 text-accent-foreground shrink-0">
                  PREMIUM
                </Badge>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                {topPrediction.confidence && !isFinished && (
                  <Badge variant="outline" className="text-xs">
                    <ShieldIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5 sm:mr-1" />
                    {topPrediction.confidence}
                  </Badge>
                )}
                {topPrediction.odds && (
                  <Badge variant="outline" className="text-xs border-accent/50 text-accent">
                    Odds: {topPrediction.odds.toFixed(2)}
                  </Badge>
                )}
              </div>
              <Badge
                variant={topPrediction.probability >= 0.85 ? "default" : "secondary"}
                className="font-bold text-xs sm:text-sm shrink-0"
              >
                {Math.round(topPrediction.probability * 100)}%
              </Badge>
            </div>

            {!isFinished && (
              <div className="w-full h-1.5 sm:h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-500",
                    topPrediction.probability >= 0.85 
                      ? "bg-gradient-to-r from-primary to-primary/80" 
                      : "bg-gradient-to-r from-secondary to-secondary/80"
                  )}
                  style={{ width: `${topPrediction.probability * 100}%` }}
                />
              </div>
            )}

            {topPrediction.justification && !shouldBlur && !isFinished && (
              <p className="text-xs text-muted-foreground border-l-2 border-primary/30 pl-2 leading-relaxed line-clamp-2 sm:line-clamp-3">
                {topPrediction.justification}
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Other Predictions - Compact */}
      {displayPredictions.slice(1).map((pred, idx) => {
        const isBlurred = pred.isPremium && !hasAccess;
        const showResult = isFinished && pred.isCorrect !== null && pred.isCorrect !== undefined;
        const isObserving =
          !isFinished &&
          (pred.liveStatus === "observing" ||
            pred.decision === "aguardar_ao_vivo");
        const pct = Math.round(pred.probability * 100);
        const stateLabel = showResult
          ? pred.isCorrect ? "Acertou" : "Errou"
          : isObserving ? "Em observação" : `${pct}% de confiança`;
        
        return (
          <InfoDisclosure
            key={idx}
            title={pred.market}
            description={stateLabel}
            triggerLabel={`${pred.market} — ${stateLabel}`}
            body={
              <div className="space-y-3">
                {pred.confidence && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Confiança</span>
                    <span className="font-semibold">{pred.confidence}</span>
                  </div>
                )}
                {pred.odds && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Odd</span>
                    <span className="font-semibold tabular-nums">{pred.odds.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Probabilidade</span>
                  <span className="font-semibold tabular-nums">{pct}%</span>
                </div>
                {pred.justification && (
                  <p className="text-xs text-muted-foreground border-l-2 border-primary/30 pl-2 leading-relaxed">
                    {pred.justification}
                  </p>
                )}
              </div>
            }
            ctaLabel="Ver análise completa"
            ctaHref={`/match/${matchId}`}
          >
          <div
            className={cn(
              "flex items-center justify-between gap-2 p-2 rounded-md transition-colors relative cursor-pointer",
              showResult && pred.isCorrect
                ? "liquid-glass-row-success"
                : showResult && !pred.isCorrect
                  ? "liquid-glass-row-danger"
                  : isObserving
                    ? "liquid-glass-row opacity-80"
                    : "liquid-glass-row",
              isBlurred && "filter blur-[2px]"
            )}
          >
            {isBlurred && (
              <div className="absolute inset-0 flex items-center justify-center z-10 bg-card/80 backdrop-blur-[1px] rounded">
                <LockIcon className="h-3 w-3 text-accent" />
              </div>
            )}
            
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {showResult ? (
                pred.isCorrect ? (
                  <CheckCircleIcon className="h-4 w-4 text-primary shrink-0" />
                ) : (
                  <XCircleIcon className="h-4 w-4 text-destructive shrink-0" />
                )
              ) : isObserving ? (
                <Eye className="h-3.5 w-3.5 text-muted-foreground shrink-0 animate-pulse" />
              ) : (
                <TrendUpIcon className="h-3 w-3 text-primary shrink-0" />
              )}
              <span className={cn(
                "text-xs font-medium truncate",
                isObserving && "text-muted-foreground"
              )}>{pred.market}</span>
              {pred.isPremium && <CrownIcon className="h-3 w-3 text-accent shrink-0" />}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {showResult ? (
                <Badge
                  variant={pred.isCorrect ? "default" : "destructive"}
                  className="text-xs px-1.5"
                >
                  {pred.isCorrect ? "✓ Acertou" : "✗ Errou"}
                </Badge>
              ) : isObserving ? (
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge
                        variant="outline"
                        className="text-xs px-1.5 border-muted-foreground/30 text-muted-foreground gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        Em observação
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs max-w-[220px]">
                      {pred.liveReason || "Aguardando dados ao vivo para validar"}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <>
                  {pred.odds && (
                    <span className="text-xs text-muted-foreground">{pred.odds.toFixed(2)}</span>
                  )}
                  <Badge variant="secondary" className="text-xs px-1.5">
                    {Math.round(pred.probability * 100)}%
                  </Badge>
                </>
              )}
            </div>
          </div>
          </InfoDisclosure>
        );
      })}

      {/* View More Button */}
      {predictions.length > showOnlyTop && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => navigate(`/match/${matchId}`)}
        >
          Ver todas as {predictions.length} análises completas
        </Button>
      )}
    </div>
  );
};
