import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendUpIcon, TrendDownIcon, MinusIcon, FlameIcon, ZapIcon, AlertIcon } from "@/components/icons";
import { Progress } from "@/components/ui/progress";

interface MomentumAnalysisProps {
  matchData: any;
}

export const MomentumAnalysis = ({ matchData }: MomentumAnalysisProps) => {
  if (matchData.status !== 'live') {
    return null;
  }

  // Analisar eventos recentes para calcular momentum
  const calculateMomentum = () => {
    const goalsHome = matchData.goals_home || [];
    const goalsAway = matchData.goals_away || [];
    const cardsHome = matchData.cards_home || [];
    const cardsAway = matchData.cards_away || [];
    const elapsed = matchData.elapsed || 0;

    // Eventos dos últimos 15 minutos
    const recentGoalsHome = goalsHome.filter((g: any) => elapsed - g.time <= 15).length;
    const recentGoalsAway = goalsAway.filter((g: any) => elapsed - g.time <= 15).length;
    const recentCardsHome = cardsHome.filter((c: any) => elapsed - c.time <= 15).length;
    const recentCardsAway = cardsAway.filter((c: any) => elapsed - c.time <= 15).length;

    // Calcular pontuação de momentum (0-100)
    const homeScore = (recentGoalsHome * 30) - (recentGoalsAway * 20) - (recentCardsHome * 10) + (recentCardsAway * 5);
    const awayScore = (recentGoalsAway * 30) - (recentGoalsHome * 20) - (recentCardsAway * 10) + (recentCardsHome * 5);

    const totalScore = Math.abs(homeScore) + Math.abs(awayScore) || 1;
    const homeMomentum = ((homeScore + totalScore) / (2 * totalScore)) * 100;
    const awayMomentum = 100 - homeMomentum;

    // Determinar tendência
    let trend: 'up' | 'down' | 'neutral';
    let intensity: 'high' | 'medium' | 'low';

    if (homeMomentum > 65) {
      trend = 'up';
      intensity = homeMomentum > 80 ? 'high' : 'medium';
    } else if (homeMomentum < 35) {
      trend = 'down';
      intensity = homeMomentum < 20 ? 'high' : 'medium';
    } else {
      trend = 'neutral';
      intensity = 'low';
    }

    // Insights baseados nos eventos
    const insights: string[] = [];
    
    if (recentGoalsHome > 0) {
      insights.push(`${matchData.home_team} marcou ${recentGoalsHome} gol(s) recentemente`);
    }
    if (recentGoalsAway > 0) {
      insights.push(`${matchData.away_team} marcou ${recentGoalsAway} gol(s) recentemente`);
    }
    if (recentCardsHome >= 2) {
      insights.push(`${matchData.home_team} com ${recentCardsHome} cartões recentes - jogo tenso`);
    }
    if (recentCardsAway >= 2) {
      insights.push(`${matchData.away_team} com ${recentCardsAway} cartões recentes - jogo tenso`);
    }
    if (elapsed > 75 && Math.abs(matchData.home_score - matchData.away_score) === 1) {
      insights.push("Jogo apertado nos minutos finais - momento decisivo!");
    }
    if (elapsed > 60 && (recentGoalsHome + recentGoalsAway) === 0) {
      insights.push("Sem gols recentes - jogo travado");
    }

    return {
      homeMomentum,
      awayMomentum,
      trend,
      intensity,
      insights,
      recentEvents: {
        goalsHome: recentGoalsHome,
        goalsAway: recentGoalsAway,
        cardsHome: recentCardsHome,
        cardsAway: recentCardsAway
      }
    };
  };

  const momentum = calculateMomentum();

const getTrendIcon = () => {
    switch (momentum.trend) {
      case 'up':
        return <TrendUpIcon size={20} className="text-primary" />;
      case 'down':
        return <TrendDownIcon size={20} className="text-destructive" />;
      default:
        return <MinusIcon size={20} className="text-muted-foreground" />;
    }
  };

const getIntensityBadge = () => {
    const variants = {
      high: { label: "Momentum Forte", icon: <FlameIcon size={16} /> },
      medium: { label: "Momentum Moderado", icon: <ZapIcon size={16} /> },
      low: { label: "Jogo Equilibrado", icon: <MinusIcon size={16} /> }
    };

    const variant = variants[momentum.intensity];
    return (
      <Badge variant={momentum.intensity === 'high' ? 'default' : 'secondary'} className="flex items-center gap-2">
        {variant.icon}
        {variant.label}
      </Badge>
    );
  };

  return (
    <Card className="p-6 border-primary/20 shadow-[0_0_15px_hsl(var(--primary)/0.15)]">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            {getTrendIcon()}
            <h3 className="text-xl font-bold">Análise de Momentum</h3>
          </div>
          {getIntensityBadge()}
        </div>

        {/* Barra de Momentum */}
        <div className="space-y-3">
          <div className="flex justify-between text-sm font-medium">
            <span className={momentum.homeMomentum > 50 ? "text-primary" : "text-muted-foreground"}>
              {matchData.home_team}
            </span>
            <span className={momentum.awayMomentum > 50 ? "text-primary" : "text-muted-foreground"}>
              {matchData.away_team}
            </span>
          </div>
          
          <div className="relative h-3 bg-muted rounded-full overflow-hidden">
            <div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-1000"
              style={{ width: `${momentum.homeMomentum}%` }}
            />
            <div 
              className="absolute right-0 top-0 h-full bg-gradient-to-l from-destructive to-destructive/80 transition-all duration-1000"
              style={{ width: `${momentum.awayMomentum}%` }}
            />
          </div>

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{momentum.homeMomentum.toFixed(0)}%</span>
            <span>{momentum.awayMomentum.toFixed(0)}%</span>
          </div>
        </div>

        {/* Eventos Recentes (últimos 15 min) */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Últimos 15 min</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <span className="font-semibold">{momentum.recentEvents.goalsHome}</span>
                <span className="text-muted-foreground">⚽</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-semibold">{momentum.recentEvents.cardsHome}</span>
                <span className="text-yellow-500">🟨</span>
              </div>
            </div>
          </div>
          <div className="space-y-2 text-right">
            <p className="text-sm font-medium text-muted-foreground">Últimos 15 min</p>
            <div className="flex items-center justify-end gap-4 text-sm">
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">⚽</span>
                <span className="font-semibold">{momentum.recentEvents.goalsAway}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-yellow-500">🟨</span>
                <span className="font-semibold">{momentum.recentEvents.cardsAway}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Insights */}
        {momentum.insights.length > 0 && (
          <div className="space-y-2 pt-4 border-t border-border">
<div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
              <AlertIcon size={16} />
              <span>Insights</span>
            </div>
            <div className="space-y-2">
              {momentum.insights.map((insight, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <div className="mt-1 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">{insight}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tempo do Jogo */}
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground pt-4 border-t border-border">
          <span className="font-medium">{matchData.elapsed || 0}'</span>
          <span>•</span>
          <span className="capitalize">{matchData.period || 'N/A'}</span>
        </div>
      </div>
    </Card>
  );
};
