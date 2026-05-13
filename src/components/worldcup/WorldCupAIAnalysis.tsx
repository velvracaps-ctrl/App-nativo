import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { WorldCupAIPrediction } from "@/hooks/useWorldCup";
import {
  WCBrainIcon,
  WCTargetIcon,
  WCTrendUpIcon,
  WCZapIcon,
  WCAlertIcon,
  WCCheckCircleIcon,
  WCXCircleIcon,
  WCSparklesIcon,
} from "@/components/icons";

interface WorldCupAIAnalysisProps {
  prediction: WorldCupAIPrediction | null;
  isLoading?: boolean;
  homeTeamName?: string;
  awayTeamName?: string;
  compact?: boolean;
}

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
    color: "bg-yellow-500", 
    textColor: "text-yellow-400",
    Icon: WCTargetIcon 
  },
  low: { 
    label: "Baixa", 
    color: "bg-orange-500", 
    textColor: "text-orange-400",
    Icon: WCAlertIcon 
  },
};

// Helper to generate market insight text
const getMarketInsight = (label: string, value: number, homeTeam: string, awayTeam: string): string => {
  const pct = value * 100;
  if (label === "home") {
    if (pct >= 60) return `${homeTeam} é forte favorito. Histórico e ranking apontam clara vantagem.`;
    if (pct >= 45) return `${homeTeam} tem leve favoritismo, mas a partida promete equilíbrio.`;
    return `${homeTeam} como mandante não é favorito neste confronto.`;
  }
  if (label === "draw") {
    if (pct >= 30) return `Alta probabilidade de empate — jogos de Copa nesta fase frequentemente terminam equilibrados.`;
    return `Empate é possível mas não é o cenário mais provável segundo o modelo.`;
  }
  if (label === "away") {
    if (pct >= 60) return `${awayTeam} é forte favorito mesmo jogando fora. Qualidade técnica superior.`;
    if (pct >= 45) return `${awayTeam} tem boas chances de vencer, partida aberta.`;
    return `${awayTeam} entra como azarão, mas surpresas acontecem na Copa.`;
  }
  if (label === "over25") {
    if (pct >= 60) return `Jogo com tendência ofensiva. Ambas as seleções costumam criar muitas chances.`;
    return `Modelo indica jogo mais cauteloso, típico de fases eliminatórias.`;
  }
  if (label === "under25") {
    if (pct >= 55) return `Jogo tende a ser travado. Seleções priorizando a defesa.`;
    return `Possibilidade de poucos gols, mas ataque pode surpreender.`;
  }
  if (label === "over15") {
    if (pct >= 75) return `Muito provável que saia mais de 1 gol. Raro jogos terminarem 0x0 ou 1x0 neste nível.`;
    return `Pode haver poucos gols — ambos os times são organizados defensivamente.`;
  }
  if (label === "btts_yes") {
    if (pct >= 55) return `Ambas seleções têm capacidade ofensiva para marcar. Defesas apresentam vulnerabilidades.`;
    return `Uma das seleções pode ter dificuldade para marcar neste confronto.`;
  }
  if (label === "btts_no") {
    if (pct >= 55) return `Pelo menos uma seleção deve ficar sem marcar. Defesa sólida de um dos lados.`;
    return `Ambas tendem a marcar, tornando este mercado mais arriscado.`;
  }
  return "";
};

export const WorldCupAIAnalysis = ({ 
  prediction, 
  isLoading, 
  homeTeamName = "Casa",
  awayTeamName = "Fora",
  compact = false 
}: WorldCupAIAnalysisProps) => {
  if (isLoading) {
    return (
      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-5 rounded-full" />
          <Skeleton className="h-5 w-32" />
        </div>
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-10 w-full" />
      </Card>
    );
  }

  if (!prediction) {
    return (
      <Card className="p-4 border-dashed">
        <div className="flex items-center gap-2 text-muted-foreground">
          <WCBrainIcon size={20} />
          <span className="text-sm">Análise AI pendente...</span>
        </div>
      </Card>
    );
  }

  const config = confidenceConfig[prediction.confidence_level];
  const ConfidenceIcon = config.Icon;

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-3 border border-primary/20"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <WCBrainIcon size={16} className="text-primary" />
            <span className="text-xs font-medium text-primary">Palpite IA</span>
          </div>
          <Badge variant="outline" className={`${config.textColor} text-xs`}>
            <ConfidenceIcon size={12} className="mr-1" />
            {config.label}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">{prediction.recommended_bet}</span>
          <span className="text-sm font-bold text-primary">
            {(prediction.recommended_bet_probability * 100).toFixed(0)}%
          </span>
        </div>
      </motion.div>
    );
  }

  // Build all markets for full analysis
  const markets: { label: string; key: string; value: number; icon: React.ReactNode }[] = [];

  markets.push(
    { label: `Vitória ${homeTeamName}`, key: "home", value: prediction.home_win_probability, icon: <WCTrendUpIcon size={14} className="text-primary" /> },
    { label: "Empate", key: "draw", value: prediction.draw_probability, icon: <WCTargetIcon size={14} className="text-muted-foreground" /> },
    { label: `Vitória ${awayTeamName}`, key: "away", value: prediction.away_win_probability, icon: <WCTrendUpIcon size={14} className="text-destructive/80" /> },
  );

  if (prediction.over_25_probability != null)
    markets.push({ label: "Mais de 2.5 Gols", key: "over25", value: prediction.over_25_probability, icon: <WCZapIcon size={14} className="text-primary" /> });
  if (prediction.under_25_probability != null)
    markets.push({ label: "Menos de 2.5 Gols", key: "under25", value: prediction.under_25_probability, icon: <WCAlertIcon size={14} className="text-amber-400" /> });
  if (prediction.over_15_probability != null)
    markets.push({ label: "Mais de 1.5 Gols", key: "over15", value: prediction.over_15_probability, icon: <WCZapIcon size={14} className="text-emerald-400" /> });
  if (prediction.btts_yes_probability != null)
    markets.push({ label: "Ambas Marcam - Sim", key: "btts_yes", value: prediction.btts_yes_probability, icon: <WCCheckCircleIcon size={14} className="text-primary" /> });
  if (prediction.btts_no_probability != null)
    markets.push({ label: "Ambas Marcam - Não", key: "btts_no", value: prediction.btts_no_probability, icon: <WCXCircleIcon size={14} className="text-muted-foreground" /> });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <WCBrainIcon size={18} className="text-primary" />
          <span className="text-sm font-semibold">Análise Completa</span>
          <WCSparklesIcon size={14} className="text-yellow-500" />
        </div>
        <Badge className={`${config.color} text-white text-[10px]`}>
          <ConfidenceIcon size={12} className="mr-1" />
          Confiança {config.label}
        </Badge>
      </div>

      {/* Recommended Bet - Hero */}
      <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Palpite Recomendado</span>
          {prediction.was_correct !== null && (
            prediction.was_correct ? (
              <Badge variant="default" className="bg-green-500 text-[10px]">
                <WCCheckCircleIcon size={10} className="mr-1" />
                Acertou
              </Badge>
            ) : (
              <Badge variant="destructive" className="text-[10px]">
                <WCXCircleIcon size={10} className="mr-1" />
                Errou
              </Badge>
            )
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base font-bold">{prediction.recommended_bet}</span>
          <div className="text-right">
            <span className="text-xl font-bold text-primary">
              {(prediction.recommended_bet_probability * 100).toFixed(0)}%
            </span>
            {prediction.recommended_bet_odds && (
              <p className="text-[10px] text-muted-foreground">
                Odd: {prediction.recommended_bet_odds.toFixed(2)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* All Markets - Full Breakdown */}
      <div className="space-y-1">
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
          Todos os Mercados Analisados
        </span>
        <div className="space-y-2.5">
          {markets.map((market, i) => {
            const pct = market.value * 100;
            const insight = getMarketInsight(market.key, market.value, homeTeamName, awayTeamName);
            return (
              <motion.div
                key={market.key}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="p-2.5 rounded-lg bg-muted/30 border border-border space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {market.icon}
                    <span className="text-xs font-medium">{market.label}</span>
                  </div>
                  <Badge
                    variant={pct >= 60 ? "default" : pct >= 40 ? "secondary" : "outline"}
                    className="text-xs px-1.5 h-5 tabular-nums"
                  >
                    {pct.toFixed(0)}%
                  </Badge>
                </div>
                <Progress value={pct} className="h-1.5" />
                {insight && (
                  <p className="text-[10px] text-muted-foreground leading-relaxed pl-5">
                    {insight}
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Analysis Summary */}
      {prediction.analysis_summary && (
        <div className="p-3 rounded-lg bg-muted/50 border border-border">
          <div className="flex items-center gap-1.5 mb-1.5">
            <WCBrainIcon size={12} className="text-primary" />
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Resumo da IA</span>
          </div>
          <p className="text-xs text-foreground/80 leading-relaxed">{prediction.analysis_summary}</p>
        </div>
      )}

      {/* Key Factors */}
      {prediction.key_factors && prediction.key_factors.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            Fatores-Chave
          </span>
          <div className="flex flex-wrap gap-1.5">
            {prediction.key_factors.map((factor, idx) => (
              <Badge key={idx} variant="outline" className="text-[10px]">
                {factor}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default WorldCupAIAnalysis;
