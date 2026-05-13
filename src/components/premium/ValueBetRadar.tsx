import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TargetIcon, TrendUpIcon, ZapIcon } from "@/components/icons";

interface ValueBet {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  market: string;
  odds: number;
  probability: number;
  impliedProbability: number;
  edge: number;
  expectedValue: number;
  confidence: string;
}

interface ValueBetRadarProps {
  predictions: any[];
}

export const ValueBetRadar = ({ predictions }: ValueBetRadarProps) => {
  // Calculate value bets from predictions
  const valueBets: ValueBet[] = predictions
    .filter(p => p.odds && p.odds > 1 && p.probability && p.probability > 0)
    .map(p => {
      const probDecimal = p.probability > 1 ? p.probability / 100 : p.probability;
      const impliedProbability = 1 / p.odds;
      const edge = probDecimal - impliedProbability;
      const expectedValue = probDecimal * (p.odds - 1) - (1 - probDecimal);
      
      return {
        matchId: p.match_id,
        homeTeam: p.matches?.home_team || 'Time A',
        awayTeam: p.matches?.away_team || 'Time B',
        market: p.market_name,
        odds: Number(p.odds),
        probability: probDecimal * 100,
        impliedProbability: impliedProbability * 100,
        edge: edge * 100,
        expectedValue: expectedValue * 100,
        confidence: p.confidence_level,
      };
    })
    .filter(vb => vb.edge > 3)
    .sort((a, b) => b.edge - a.edge)
    .slice(0, 10);

  const getEdgeColor = (edge: number) => {
    if (edge >= 15) return "text-primary bg-primary/10";
    if (edge >= 10) return "text-primary/80 bg-primary/10";
    if (edge >= 5) return "text-amber-400 bg-amber-500/10";
    return "text-muted-foreground bg-muted/50";
  };

const getEVIcon = (ev: number) => {
    if (ev >= 20) return <ZapIcon size={14} className="text-amber-400" />;
    if (ev >= 10) return <TrendUpIcon size={14} className="text-primary" />;
    return <TargetIcon size={14} className="text-muted-foreground" />;
  };

  return (
    <Card className="border-border/40">
      <CardHeader className="pb-2 space-y-1">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <div className="relative">
              <TargetIcon size={16} className="text-primary animate-pulse" />
            </div>
            Value Bet Radar
          </CardTitle>
          <Badge variant="outline" className="text-[10px] bg-primary/5 text-primary/80 border-primary/20 px-1.5">
            EV+
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5 pt-2">
        {valueBets.length === 0 ? (
          <div className="text-center py-8">
            <div className="relative inline-block mb-3">
              <TargetIcon size={40} className="text-muted-foreground/30 animate-pulse" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">
              A IA está monitorando o mercado.
            </p>
            <p className="text-xs text-muted-foreground/70">
              Oportunidades EV+ aparecem automaticamente.
            </p>
          </div>
        ) : (
          valueBets.map((bet, index) => (
            <div
              key={`${bet.matchId}-${bet.market}-${index}`}
              className="p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {bet.homeTeam} vs {bet.awayTeam}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{bet.market}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {getEVIcon(bet.expectedValue)}
                  <Badge className={`text-[10px] ${getEdgeColor(bet.edge)} border-0 px-1.5 py-0`}>
                    +{bet.edge.toFixed(1)}%
                  </Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground/70">Odds</span>
                  <p className="font-semibold tabular-nums">{bet.odds.toFixed(2)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground/70">Prob</span>
                  <p className="font-semibold tabular-nums text-primary">{bet.probability.toFixed(0)}%</p>
                </div>
                <div>
                  <span className="text-muted-foreground/70">EV</span>
                  <p className="font-semibold tabular-nums text-primary">+{bet.expectedValue.toFixed(1)}%</p>
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-border/30">
                <div className="flex justify-between text-[10px] text-muted-foreground/70 mb-1">
                  <span>Nossa probabilidade</span>
                  <span>vs Implícita ({bet.impliedProbability.toFixed(0)}%)</span>
                </div>
                <div className="relative h-1.5 bg-muted/50 rounded-full overflow-hidden">
                  <div 
                    className="absolute h-full bg-muted-foreground/20 rounded-full"
                    style={{ width: `${Math.min(bet.impliedProbability, 100)}%` }}
                  />
                  <div 
                    className="absolute h-full bg-primary rounded-full"
                    style={{ width: `${Math.min(bet.probability, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};