import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BellIcon, TrendDownIcon, TrendUpIcon, AlertIcon } from "@/components/icons";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToolCache } from "@/hooks/useToolCache";
import { CacheNotice } from "./CacheNotice";
import { ToolPlaceholder } from "./ToolPlaceholder";

interface SteamAlert {
  id: string;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  market: string;
  previousOdds: number;
  currentOdds: number;
  changePercent: number;
  direction: 'up' | 'down';
  timestamp: Date;
  severity: 'low' | 'medium' | 'high';
}

export const OddsSteamAlerts = () => {
  const { data: alerts, setData: setAlerts, savedAt, fromCache } =
    useToolCache<SteamAlert[]>("odds-steam-alerts", []);
  const [loading, setLoading] = useState(alerts.length === 0);

  useEffect(() => {
    const fetchOddsHistory = async () => {
      try {
        const { data: oddsData } = await supabase
          .from('odds_history')
          .select(`
            *,
            predictions!inner(
              market_name,
              matches!inner(home_team, away_team)
            )
          `)
          .order('recorded_at', { ascending: false })
          .limit(100);

        if (oddsData) {
          // Group by prediction_id and detect significant changes
          const groupedOdds = oddsData.reduce((acc: any, item: any) => {
            if (!acc[item.prediction_id]) {
              acc[item.prediction_id] = [];
            }
            acc[item.prediction_id].push(item);
            return acc;
          }, {});

          const steamAlerts: SteamAlert[] = [];

          Object.entries(groupedOdds).forEach(([predId, items]: [string, any]) => {
            if (items.length >= 2) {
              const latest = items[0];
              const previous = items[1];
              const changePercent = ((latest.odds - previous.odds) / previous.odds) * 100;
              
              // Only alert if change is significant (>3%)
              if (Math.abs(changePercent) > 3) {
                const severity = Math.abs(changePercent) > 10 ? 'high' : 
                               Math.abs(changePercent) > 5 ? 'medium' : 'low';
                
                steamAlerts.push({
                  id: predId,
                  matchId: latest.prediction_id,
                  homeTeam: latest.predictions?.matches?.home_team || 'Time A',
                  awayTeam: latest.predictions?.matches?.away_team || 'Time B',
                  market: latest.predictions?.market_name || 'Mercado',
                  previousOdds: previous.odds,
                  currentOdds: latest.odds,
                  changePercent,
                  direction: changePercent > 0 ? 'up' : 'down',
                  timestamp: new Date(latest.recorded_at),
                  severity,
                });
              }
            }
          });

          setAlerts(
            steamAlerts
              .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
              .slice(0, 10)
          );
        }
      } catch (error) {
        console.error('Error fetching odds history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOddsHistory();
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'medium': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      default: return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
    }
  };

  const formatTimeAgo = (date: Date | string) => {
    const d = date instanceof Date ? date : new Date(date);
    const seconds = Math.floor((new Date().getTime() - d.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s atrás`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m atrás`;
    return `${Math.floor(seconds / 3600)}h atrás`;
  };

  return (
    <Card className="border-orange-500/20 bg-gradient-to-br from-card to-orange-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <BellIcon className="h-5 w-5 text-orange-400" />
          Odds Steam Alerts
          {alerts.length > 0 && (
            <Badge variant="destructive" className="ml-auto text-xs animate-pulse">
              {alerts.length} alertas
            </Badge>
          )}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Movimentações suspeitas de odds (sharp money)
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {loading ? (
          <ToolPlaceholder rows={3} rowHeight={64} message="Buscando movimentações…" hint="Monitorando linhas de odds" />
        ) : alerts.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <BellIcon className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma movimentação suspeita</p>
            <p className="text-xs">Alertas de steam moves aparecerão aqui</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3 rounded-lg border ${getSeverityColor(alert.severity)} transition-all hover:scale-[1.02]`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {alert.severity === 'high' && (
                      <AlertIcon className="h-4 w-4 text-red-400 animate-pulse" />
                    )}
                    <p className="text-sm font-medium truncate">
                      {alert.homeTeam} vs {alert.awayTeam}
                    </p>
                  </div>
                  <p className="text-xs opacity-80 truncate">{alert.market}</p>
                </div>
                <span className="text-xs opacity-60">{formatTimeAgo(alert.timestamp)}</span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm line-through opacity-50">{alert.previousOdds.toFixed(2)}</span>
                  {alert.direction === 'up' ? (
                    <TrendUpIcon className="h-4 w-4 text-red-400" />
                  ) : (
                    <TrendDownIcon className="h-4 w-4 text-green-400" />
                  )}
                  <span className="text-sm font-bold">{alert.currentOdds.toFixed(2)}</span>
                </div>
                <Badge variant="outline" className={`text-xs ${
                  alert.direction === 'down' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {alert.changePercent > 0 ? '+' : ''}{alert.changePercent.toFixed(1)}%
                </Badge>
              </div>
              
              {alert.direction === 'down' && (
                <p className="text-xs mt-2 text-green-400">
                  💰 Sharp money detectado - odds caindo
                </p>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};