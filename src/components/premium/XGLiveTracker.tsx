import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { TargetIcon, TrendUpIcon } from "@/components/icons";
import { isLive } from "@/lib/matchStatus";

interface XGData {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  homeXG: number;
  awayXG: number;
  homeGoals: number;
  awayGoals: number;
  elapsed: number;
  xgTimeline: { minute: number; homeXG: number; awayXG: number }[];
  overperforming: 'home' | 'away' | 'none';
}

interface XGLiveTrackerProps {
  liveMatches: any[];
}

export const XGLiveTracker = ({ liveMatches }: XGLiveTrackerProps) => {
  const [xgData, setXgData] = useState<XGData[]>([]);

  useEffect(() => {
    const calculated = liveMatches
      .filter(m => isLive(m.status))
      .map(match => {
        const elapsed = match.elapsed || 0;
        
        const homeShots = match.shots_home || 0;
        const awayShots = match.shots_away || 0;
        const homeShotsOnTarget = match.shots_on_target_home || 0;
        const awayShotsOnTarget = match.shots_on_target_away || 0;

        const homeXG = (homeShots * 0.08) + (homeShotsOnTarget * 0.25);
        const awayXG = (awayShots * 0.08) + (awayShotsOnTarget * 0.25);

        const homeGoals = match.home_score || 0;
        const awayGoals = match.away_score || 0;

        const homeDiff = homeGoals - homeXG;
        const awayDiff = awayGoals - awayXG;
        let overperforming: 'home' | 'away' | 'none' = 'none';
        if (homeDiff > 0.5 && homeDiff > awayDiff) overperforming = 'home';
        else if (awayDiff > 0.5 && awayDiff > homeDiff) overperforming = 'away';

        const timeline = [];
        for (let i = 15; i <= elapsed; i += 15) {
          timeline.push({
            minute: i,
            homeXG: homeXG * (i / elapsed),
            awayXG: awayXG * (i / elapsed),
          });
        }

        return {
          matchId: match.id,
          homeTeam: match.home_team,
          awayTeam: match.away_team,
          homeXG,
          awayXG,
          homeGoals,
          awayGoals,
          elapsed,
          xgTimeline: timeline,
          overperforming,
        };
      });

    setXgData(calculated);
  }, [liveMatches]);

  const getXGComparison = (xg: number, goals: number) => {
    const diff = goals - xg;
    if (diff > 0.5) return { text: 'Superando xG', color: 'text-green-400' };
    if (diff < -0.5) return { text: 'Abaixo do xG', color: 'text-red-400' };
    return { text: 'No esperado', color: 'text-yellow-400' };
  };

  return (
    <Card className="border-blue-500/20 bg-gradient-to-br from-card to-blue-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <TargetIcon className="h-5 w-5 text-blue-400" />
          xG Live Tracker
          {xgData.length > 0 && (
            <Badge variant="outline" className="ml-auto text-xs bg-blue-500/10 text-blue-400 border-blue-500/30 animate-pulse">
              {xgData.length} ao vivo
            </Badge>
          )}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Expected Goals em tempo real
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {xgData.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <TargetIcon className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum jogo ao vivo</p>
            <p className="text-xs">O xG será calculado durante partidas</p>
          </div>
        ) : (
          xgData.map((data) => {
            const homeComparison = getXGComparison(data.homeXG, data.homeGoals);
            const awayComparison = getXGComparison(data.awayXG, data.awayGoals);

            return (
              <div
                key={data.matchId}
                className="p-3 rounded-lg bg-background/50 border border-border/50"
              >
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="outline" className="text-xs bg-red-500/20 text-red-400 border-red-500/30">
                    🔴 {data.elapsed}'
                  </Badge>
                  <span className="text-sm font-bold">
                    {data.homeGoals} - {data.awayGoals}
                  </span>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium truncate flex-1">{data.homeTeam}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-blue-400">
                        {data.homeXG.toFixed(2)} xG
                      </span>
                      <Badge variant="outline" className={`text-xs ${homeComparison.color}`}>
                        {data.homeGoals} gols
                      </Badge>
                    </div>
                  </div>
                  <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="absolute h-full bg-blue-500/50 rounded-full"
                      style={{ width: `${Math.min(data.homeXG * 30, 100)}%` }}
                    />
                    <div
                      className="absolute h-full bg-green-500 rounded-full"
                      style={{ width: `${Math.min(data.homeGoals * 30, 100)}%` }}
                    />
                  </div>
                  <p className={`text-xs ${homeComparison.color}`}>
                    {homeComparison.text}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium truncate flex-1">{data.awayTeam}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-blue-400">
                        {data.awayXG.toFixed(2)} xG
                      </span>
                      <Badge variant="outline" className={`text-xs ${awayComparison.color}`}>
                        {data.awayGoals} gols
                      </Badge>
                    </div>
                  </div>
                  <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="absolute h-full bg-blue-500/50 rounded-full"
                      style={{ width: `${Math.min(data.awayXG * 30, 100)}%` }}
                    />
                    <div
                      className="absolute h-full bg-green-500 rounded-full"
                      style={{ width: `${Math.min(data.awayGoals * 30, 100)}%` }}
                    />
                  </div>
                  <p className={`text-xs ${awayComparison.color}`}>
                    {awayComparison.text}
                  </p>
                </div>

                {data.overperforming !== 'none' && (
                  <div className="mt-2 p-2 rounded bg-green-500/10 border border-green-500/20">
                    <p className="text-xs flex items-center gap-1">
                      <TrendUpIcon className="h-3 w-3 text-green-400" />
                      <span className="font-medium text-green-400">
                        {data.overperforming === 'home' ? data.homeTeam : data.awayTeam}
                      </span>
                      <span className="text-muted-foreground">está superando o xG esperado</span>
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};
