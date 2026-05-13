import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActivityLineIcon, TrendUpIcon, TrendDownIcon } from "@/components/icons";
import { useEffect, useState } from "react";
import { isLive } from "@/lib/matchStatus";

// Minus icon inline
const MinusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M5 12H19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

interface MomentumData {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  homeMomentum: number;
  awayMomentum: number;
  trend: 'home' | 'away' | 'neutral';
  elapsed: number;
  events: string[];
}

interface LiveMomentumScoreProps {
  liveMatches: any[];
}

export const LiveMomentumScore = ({ liveMatches }: LiveMomentumScoreProps) => {
  const [momentumData, setMomentumData] = useState<MomentumData[]>([]);

  useEffect(() => {
    // Calculate momentum based on live match statistics
    const calculated = liveMatches
      .filter(m => isLive(m.status))
      .map(match => {
        // Calculate momentum score based on various factors
        const homePossession = match.possession_home || 50;
        const awayPossession = match.possession_away || 50;
        const homeShots = match.shots_home || 0;
        const awayShots = match.shots_away || 0;
        const homeShotsOnTarget = match.shots_on_target_home || 0;
        const awayShotsOnTarget = match.shots_on_target_away || 0;
        const homeCorners = match.corners_home || 0;
        const awayCorners = match.corners_away || 0;
        const homeGoals = match.home_score || 0;
        const awayGoals = match.away_score || 0;

        // Weighted momentum calculation
        const homeMomentum = (
          (homePossession * 0.2) +
          (homeShots * 3) +
          (homeShotsOnTarget * 5) +
          (homeCorners * 2) +
          (homeGoals * 15)
        );

        const awayMomentum = (
          (awayPossession * 0.2) +
          (awayShots * 3) +
          (awayShotsOnTarget * 5) +
          (awayCorners * 2) +
          (awayGoals * 15)
        );

        const totalMomentum = homeMomentum + awayMomentum || 1;
        const homePercent = (homeMomentum / totalMomentum) * 100;
        const awayPercent = (awayMomentum / totalMomentum) * 100;

        // Determine trend
        let trend: 'home' | 'away' | 'neutral' = 'neutral';
        if (homePercent > 55) trend = 'home';
        else if (awayPercent > 55) trend = 'away';

        // Recent events
        const events: string[] = [];
        if (homeGoals > 0) events.push(`⚽ ${match.home_team} (${homeGoals})`);
        if (awayGoals > 0) events.push(`⚽ ${match.away_team} (${awayGoals})`);

        return {
          matchId: match.id,
          homeTeam: match.home_team,
          awayTeam: match.away_team,
          homeMomentum: homePercent,
          awayMomentum: awayPercent,
          trend,
          elapsed: match.elapsed || 0,
          events,
        };
      });

    setMomentumData(calculated);
  }, [liveMatches]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'home': return <TrendUpIcon size={16} className="text-green-400" />;
      case 'away': return <TrendDownIcon size={16} className="text-red-400" />;
      default: return <MinusIcon size={16} className="text-yellow-400" />;
    }
  };

  const getMomentumColor = (momentum: number, isHome: boolean) => {
    const high = momentum > 55;
    if (isHome) {
      return high ? 'bg-green-500' : 'bg-green-500/50';
    }
    return high ? 'bg-red-500' : 'bg-red-500/50';
  };

  return (
    <Card className="border-cyan-500/20 bg-gradient-to-br from-card to-cyan-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <ActivityLineIcon size={20} className="text-cyan-400 animate-pulse" />
          Live Momentum Score
          {momentumData.length > 0 && (
            <Badge variant="outline" className="ml-auto text-xs bg-cyan-500/10 text-cyan-400 border-cyan-500/30 animate-pulse">
              {momentumData.length} ao vivo
            </Badge>
          )}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Índice dinâmico de momentum em tempo real
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {momentumData.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <ActivityLineIcon size={40} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum jogo ao vivo</p>
            <p className="text-xs">O momentum aparecerá durante partidas</p>
          </div>
        ) : (
          momentumData.map((data) => (
            <div
              key={data.matchId}
              className="p-3 rounded-lg bg-background/50 border border-border/50"
            >
              <div className="flex items-center justify-between mb-2">
                <Badge variant="outline" className="text-xs bg-red-500/20 text-red-400 border-red-500/30">
                  🔴 {data.elapsed}'
                </Badge>
                <div className="flex items-center gap-1">
                  {getTrendIcon(data.trend)}
                  <span className="text-xs text-muted-foreground">
                    {data.trend === 'home' ? data.homeTeam : 
                     data.trend === 'away' ? data.awayTeam : 'Equilibrado'}
                  </span>
                </div>
              </div>

              {/* Teams with momentum bar */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs w-24 truncate font-medium">{data.homeTeam}</span>
                  <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getMomentumColor(data.homeMomentum, true)} transition-all duration-1000`}
                      style={{ width: `${data.homeMomentum}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold w-10 text-right text-green-400">
                    {data.homeMomentum.toFixed(0)}%
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs w-24 truncate font-medium">{data.awayTeam}</span>
                  <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getMomentumColor(data.awayMomentum, false)} transition-all duration-1000`}
                      style={{ width: `${data.awayMomentum}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold w-10 text-right text-red-400">
                    {data.awayMomentum.toFixed(0)}%
                  </span>
                </div>
              </div>

              {data.events.length > 0 && (
                <div className="mt-2 flex gap-1 flex-wrap">
                  {data.events.map((event, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {event}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};