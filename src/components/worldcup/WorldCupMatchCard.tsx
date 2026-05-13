import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WorldCupAIAnalysis } from "./WorldCupAIAnalysis";
import { WorldCupPostGameAnalysis } from "./WorldCupPostGameAnalysis";
import { 
  WCClockIcon, 
  WCPinIcon, 
  WCChevronRightIcon, 
  WCLiveIcon, 
  WCCheckIcon, 
  WCAIAnalysisIcon, 
  WCChevronDownIcon, 
  WCChevronUpIcon,
  WCZapIcon,
} from "@/components/icons";
import { Badge as BadgeUI } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { WorldCupAIPrediction, WorldCupPrediction } from "@/hooks/useWorldCup";
import { FlagBadge } from "@/components/worldcup/FlagBadge";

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
  venue: string;
  stage: "groups" | "round16" | "quarter" | "semi" | "final";
  group?: string;
  homeScore?: number;
  awayScore?: number;
  status: "upcoming" | "live" | "finished";
  hasPrediction?: boolean;
}

interface WorldCupMatchCardProps {
  match: MatchData;
  aiPrediction?: WorldCupAIPrediction | null;
  userPrediction?: WorldCupPrediction | null;
  onPredict?: (matchId: string) => void;
  showAIAnalysis?: boolean;
}

const stageLabels: Record<string, string> = {
  groups: "Fase de Grupos",
  round16: "Oitavas",
  quarter: "Quartas",
  semi: "Semifinal",
  final: "Final",
};

const confidenceColors = {
  // Contraste AA verificado em dark mode (#0E1117 bg)
  very_high: "text-primary",
  high: "text-primary",
  medium: "text-foreground/85",
  low: "text-foreground/75",
};

const confidenceLabel: Record<string, string> = {
  very_high: "muito alta",
  high: "alta",
  medium: "média",
  low: "baixa",
};

export const WorldCupMatchCard = ({ 
  match, 
  aiPrediction,
  userPrediction,
  onPredict,
  showAIAnalysis = true 
}: WorldCupMatchCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const isLive = match.status === "live";
  const isFinished = match.status === "finished";

  const homeName = match.homeTeam.name;
  const awayName = match.awayTeam.name;
  const stageLabel = stageLabels[match.stage] ?? "Copa";
  const cardAriaLabel = isFinished
    ? `${stageLabel}: ${homeName} ${match.homeScore} a ${match.awayScore} ${awayName}, jogo encerrado`
    : isLive
      ? `${stageLabel}: ${homeName} ${match.homeScore ?? 0} a ${match.awayScore ?? 0} ${awayName}, ao vivo`
      : `${stageLabel}: ${homeName} contra ${awayName}, ${match.time}`;

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <Card
        role="article"
        aria-label={cardAriaLabel}
        className={`relative overflow-hidden transition-all border-border/40 bg-gradient-to-br from-primary/[0.03] via-background to-background ${
          isLive ? "border-destructive/60 ring-1 ring-destructive/20" : "hover:border-border/70"
        }`}
      >
        {/* Acento lateral emerald — identidade Copa */}
        <div
          aria-hidden="true"
          className={`absolute left-0 top-4 bottom-4 w-[2px] rounded-full ${
            isLive ? "bg-destructive/70" : "bg-primary/50"
          }`}
        />
        <div className="p-4 pl-[14px]">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {isLive ? (
                <Badge
                  variant="destructive"
                  role="status"
                  aria-live="polite"
                  aria-label="Partida ao vivo"
                  className="motion-safe:animate-pulse h-5 text-[10px] uppercase tracking-widest px-2"
                >
                  <WCLiveIcon className="h-3 w-3 mr-1" aria-hidden="true" />
                  AO VIVO
                </Badge>
              ) : (
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                  {stageLabels[match.stage]}
                </span>
              )}
              {match.group && (
                <span className="text-[10px] text-foreground/70 uppercase tracking-wider">
                  Grupo {match.group}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              {/* AI Confidence Indicator */}
              {aiPrediction && (
                <Badge
                  variant="outline"
                  aria-label={`Probabilidade da aposta sugerida: ${(aiPrediction.recommended_bet_probability * 100).toFixed(0)} por cento, confiança ${confidenceLabel[aiPrediction.confidence_level] ?? ""}`}
                  className={`h-5 text-[10px] px-1.5 border-current/60 ${confidenceColors[aiPrediction.confidence_level]}`}
                >
                  <WCAIAnalysisIcon className="h-3 w-3 mr-1" aria-hidden="true" />
                  <span aria-hidden="true">{(aiPrediction.recommended_bet_probability * 100).toFixed(0)}%</span>
                </Badge>
              )}
              
              {!isFinished && !isLive && (
                <div
                  aria-label={`Início às ${match.time}`}
                  className="flex items-center gap-1 text-[10px] text-foreground/80 bg-card/50 px-2 py-0.5 rounded-full border border-border/40"
                >
                  <WCClockIcon className="h-3 w-3" aria-hidden="true" />
                  <span aria-hidden="true">{match.time}</span>
                </div>
              )}
            </div>
          </div>

          {/* Teams */}
          <div className="flex items-center justify-between mb-4 gap-2" role="group" aria-label="Times">
            {/* Home */}
            <div className="flex items-center gap-2.5 flex-1 min-w-0" aria-label={`Mandante: ${homeName}`}>
              <FlagBadge code={match.homeTeam.code} emoji={match.homeTeam.flag} size="md" />
              <div className="min-w-0">
                <p className="font-semibold text-foreground text-[14px] leading-tight truncate">
                  {match.homeTeam.name}
                </p>
                <p className="text-[10px] text-foreground/70 uppercase tracking-wider">
                  {isFinished || isLive ? match.homeTeam.code : "Casa"}
                </p>
              </div>
            </div>

            {/* Score / VS */}
            <div className="shrink-0 px-1 text-center">
              {isFinished || isLive ? (
                <div
                  className="flex items-center gap-1.5"
                  aria-label={`Placar: ${match.homeScore} a ${match.awayScore}`}
                >
                  <span aria-hidden="true" className="text-xl font-bold text-foreground tabular-nums">{match.homeScore}</span>
                  <span aria-hidden="true" className="text-foreground/60 text-sm">·</span>
                  <span aria-hidden="true" className="text-xl font-bold text-foreground tabular-nums">{match.awayScore}</span>
                </div>
              ) : (
                <>
                  <span aria-hidden="true" className="font-mono text-[11px] font-semibold tracking-[0.2em] text-foreground/70">
                    VS
                  </span>
                  <span className="sr-only">contra</span>
                </>
              )}
            </div>

            {/* Away */}
            <div className="flex items-center gap-2.5 flex-1 justify-end min-w-0" aria-label={`Visitante: ${awayName}`}>
              <div className="text-right min-w-0">
                <p className="font-semibold text-foreground text-[14px] leading-tight truncate">
                  {match.awayTeam.name}
                </p>
                <p className="text-[10px] text-foreground/70 uppercase tracking-wider">
                  {isFinished || isLive ? match.awayTeam.code : "Fora"}
                </p>
              </div>
              <FlagBadge code={match.awayTeam.code} emoji={match.awayTeam.flag} size="md" />
            </div>
          </div>

          {/* AI Metrics Panorama */}
          {aiPrediction && !expanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-3 space-y-2"
              aria-label="Análise da inteligência artificial"
            >
              {/* 1X2 Probabilities Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <WCAIAnalysisIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span className="text-[10px] font-semibold text-foreground/80 uppercase tracking-wider">Análise IA</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-[10px] px-2"
                    onClick={() => setExpanded(true)}
                    aria-expanded={expanded}
                    aria-controls={`ai-analysis-${match.id}`}
                    aria-label="Ver detalhes da análise IA"
                  >
                    Detalhes
                    <WCChevronDownIcon className="h-3 w-3 ml-1" aria-hidden="true" />
                  </Button>
                </div>
                
                {/* Visual probability bar */}
                <div
                  className="flex h-2 rounded-full overflow-hidden bg-muted"
                  role="img"
                  aria-label={`Probabilidades 1X2: ${match.homeTeam.code} ${(aiPrediction.home_win_probability * 100).toFixed(0)} por cento, empate ${(aiPrediction.draw_probability * 100).toFixed(0)} por cento, ${match.awayTeam.code} ${(aiPrediction.away_win_probability * 100).toFixed(0)} por cento`}
                >
                  <div
                    aria-hidden="true"
                    className="bg-primary transition-all"
                    style={{ width: `${aiPrediction.home_win_probability * 100}%` }}
                  />
                  <div
                    aria-hidden="true"
                    className="bg-muted-foreground/60 transition-all"
                    style={{ width: `${aiPrediction.draw_probability * 100}%` }}
                  />
                  <div
                    aria-hidden="true"
                    className="bg-destructive/80 transition-all"
                    style={{ width: `${aiPrediction.away_win_probability * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px]" aria-hidden="true">
                  <span className="font-semibold text-primary">{match.homeTeam.code} {(aiPrediction.home_win_probability * 100).toFixed(0)}%</span>
                  <span className="text-foreground/75">Emp {(aiPrediction.draw_probability * 100).toFixed(0)}%</span>
                  <span className="font-semibold text-destructive">{match.awayTeam.code} {(aiPrediction.away_win_probability * 100).toFixed(0)}%</span>
                </div>
              </div>

              {/* Markets Grid */}
              <div className="grid grid-cols-2 gap-1.5" role="list" aria-label="Mercados sugeridos">
                {aiPrediction.over_25_probability != null && (
                  <MarketPill label="Over 2.5" value={aiPrediction.over_25_probability} />
                )}
                {aiPrediction.under_25_probability != null && (
                  <MarketPill label="Under 2.5" value={aiPrediction.under_25_probability} />
                )}
                {aiPrediction.btts_yes_probability != null && (
                  <MarketPill label="BTTS Sim" value={aiPrediction.btts_yes_probability} />
                )}
                {aiPrediction.over_15_probability != null && (
                  <MarketPill label="Over 1.5" value={aiPrediction.over_15_probability} />
                )}
              </div>

              {/* Recommended bet highlight */}
              <div
                className="flex items-center justify-between p-2 rounded-lg bg-primary/10 border border-primary/30"
                aria-label={`Aposta sugerida: ${aiPrediction.recommended_bet}, ${(aiPrediction.recommended_bet_probability * 100).toFixed(0)} por cento${aiPrediction.recommended_bet_odds ? `, odd ${aiPrediction.recommended_bet_odds.toFixed(2)}` : ""}`}
              >
                <div className="flex items-center gap-1.5">
                  <WCZapIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span className="text-xs font-medium text-foreground">{aiPrediction.recommended_bet}</span>
                </div>
                <div className="flex items-center gap-2" aria-hidden="true">
                  {aiPrediction.recommended_bet_odds && (
                    <span className="text-[10px] text-foreground/75">
                      Odd {aiPrediction.recommended_bet_odds.toFixed(2)}
                    </span>
                  )}
                  <Badge variant="default" className="text-[10px] px-1.5 h-5">
                    {(aiPrediction.recommended_bet_probability * 100).toFixed(0)}%
                  </Badge>
                </div>
              </div>
            </motion.div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div
              className="flex items-center gap-1 text-xs text-foreground/75"
              aria-label={`Local: ${match.venue || "a definir"}`}
            >
              <WCPinIcon className="h-3 w-3" aria-hidden="true" />
              <span aria-hidden="true">{match.venue || "Local a definir"}</span>
            </div>

            <div className="flex items-center gap-2">
              {expanded && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpanded(false)}
                  aria-expanded={expanded}
                  aria-controls={`ai-analysis-${match.id}`}
                  aria-label="Fechar análise IA"
                >
                  <WCChevronUpIcon className="h-4 w-4 mr-1" aria-hidden="true" />
                  Fechar
                </Button>
              )}
              
              {!isFinished && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    size="sm" 
                    variant={match.hasPrediction ? "secondary" : "default"}
                    className={!match.hasPrediction ? "bg-primary" : ""}
                    onClick={() => onPredict?.(match.id)}
                    aria-label={
                      match.hasPrediction
                        ? `Ver palpite para ${homeName} contra ${awayName}`
                        : `Fazer palpite para ${homeName} contra ${awayName}`
                    }
                  >
                    {match.hasPrediction ? (
                      <>
                        <WCCheckIcon className="h-4 w-4 mr-1" aria-hidden="true" />
                        Ver Palpite
                      </>
                    ) : (
                      <>
                        Fazer Palpite
                        <WCChevronRightIcon className="h-4 w-4 ml-1" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Expanded Full Analysis */}
        <AnimatePresence>
          {expanded && showAIAnalysis && aiPrediction && (
            <motion.div
              id={`ai-analysis-${match.id}`}
              role="region"
              aria-label="Análise IA detalhada"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden border-t"
            >
              <div className="p-4">
                <WorldCupAIAnalysis
                  prediction={aiPrediction}
                  homeTeamName={match.homeTeam.name}
                  awayTeamName={match.awayTeam.name}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Post-Game Analysis for finished matches */}
        {isFinished && match.homeScore !== undefined && match.awayScore !== undefined && (
          <div className="border-t p-4">
            <WorldCupPostGameAnalysis
              homeTeamName={match.homeTeam.name}
              awayTeamName={match.awayTeam.name}
              actualHomeScore={match.homeScore}
              actualAwayScore={match.awayScore}
              userPrediction={userPrediction}
              aiPrediction={aiPrediction}
            />
          </div>
        )}
      </Card>
    </motion.div>
  );
};

// Sub-component for market metrics
const MarketPill = ({ label, value }: { label: string; value: number }) => {
  const pct = value * 100;
  return (
    <div
      role="listitem"
      aria-label={`${label}: ${pct.toFixed(0)} por cento`}
      className="flex items-center justify-between p-1.5 rounded bg-muted/50 border border-border"
    >
      <span aria-hidden="true" className="text-[10px] text-foreground/80">{label}</span>
      <Badge
        variant={pct >= 60 ? "default" : "secondary"}
        className="text-[10px] px-1.5 h-4"
        aria-hidden="true"
      >
        {pct.toFixed(0)}%
      </Badge>
    </div>
  );
};
