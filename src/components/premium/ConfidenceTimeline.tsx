import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClockIcon, TrendUpIcon, TrendDownIcon, MinusIcon } from "@/components/icons";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { useToolCache } from "@/hooks/useToolCache";
import { CacheNotice } from "./CacheNotice";
import { ToolPlaceholder } from "./ToolPlaceholder";

interface TimelineData {
  predictionId: string;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  market: string;
  currentProbability: number;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
  history: { time: string; probability: number }[];
}

export const ConfidenceTimeline = () => {
  const { data: timelineData, setData: setTimelineData, savedAt, fromCache } =
    useToolCache<TimelineData[]>("confidence-timeline", []);
  const [loading, setLoading] = useState(timelineData.length === 0);

  useEffect(() => {
    const fetchTimeline = async () => {
      try {
        // Fetch odds history with predictions (inclui created_at + probability
        // da predição para sintetizar o ponto inicial quando só houver 1 snapshot)
        const { data: oddsHistory } = await supabase
          .from('odds_history')
          .select(`
            *,
            predictions!inner(
              id,
              probability,
              market_name,
              match_id,
              created_at,
              matches!inner(id, home_team, away_team)
            )
          `)
          .order('recorded_at', { ascending: true })
          .limit(800);

        if (oddsHistory) {
          // Group by prediction_id
          const grouped = oddsHistory.reduce((acc: any, item: any) => {
            const predId = item.prediction_id;
            if (!acc[predId]) {
              acc[predId] = {
                prediction: item.predictions,
                history: [],
              };
            }
            acc[predId].history.push({
              time: new Date(item.recorded_at).toLocaleTimeString('pt-BR', { 
                hour: '2-digit', 
                minute: '2-digit' 
              }),
              probability: item.probability * 100,
            });
            return acc;
          }, {});

          const processed: TimelineData[] = Object.entries(grouped)
            .map(([predId, data]: [string, any]) => {
              // Se houver só 1 snapshot, sintetizamos um ponto inicial a partir
              // do horário/probabilidade originais da predição para sempre
              // termos pelo menos 2 pontos no gráfico.
              if (data.history.length < 2 && data.prediction?.created_at) {
                const baseProb = (Number(data.prediction.probability) || 0) * 100;
                const baseTime = new Date(data.prediction.created_at)
                  .toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                data.history.unshift({ time: baseTime, probability: baseProb });
              }
              return [predId, data] as [string, any];
            })
            .filter(([_, data]: [string, any]) => data.history.length >= 2)
            .map(([predId, data]: [string, any]) => {
              const history = data.history;
              const first = history[0].probability;
              const last = history[history.length - 1].probability;
              const changePercent = last - first;

              let trend: 'up' | 'down' | 'stable' = 'stable';
              if (changePercent > 3) trend = 'up';
              else if (changePercent < -3) trend = 'down';

              return {
                predictionId: predId,
                matchId: data.prediction.matches?.id || '',
                homeTeam: data.prediction.matches?.home_team || 'Time A',
                awayTeam: data.prediction.matches?.away_team || 'Time B',
                market: data.prediction.market_name,
                currentProbability: last,
                trend,
                changePercent,
                history,
              };
            })
            .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
            .slice(0, 6);

          if (processed.length === 0) {
            const fallbackEntries = Object.entries(grouped)
              .slice(0, 6)
              .map(([predId, data]: [string, any]) => {
                const history = data.history.slice(-6);
                const last = history[history.length - 1]?.probability ?? 0;
                return {
                  predictionId: predId,
                  matchId: data.prediction.matches?.id || '',
                  homeTeam: data.prediction.matches?.home_team || 'Time A',
                  awayTeam: data.prediction.matches?.away_team || 'Time B',
                  market: data.prediction.market_name,
                  currentProbability: last,
                  trend: 'stable' as const,
                  changePercent: 0,
                  history,
                };
              })
              .filter((item) => item.history.length > 0);

            setTimelineData(fallbackEntries);
            return;
          }

          setTimelineData(processed);
        }
      } catch (error) {
        console.error('Error fetching timeline:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTimeline();
  }, []);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendUpIcon size={16} className="text-green-400" />;
      case 'down': return <TrendDownIcon size={16} className="text-red-400" />;
      default: return <MinusIcon size={16} className="text-yellow-400" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-400';
      case 'down': return 'text-red-400';
      default: return 'text-yellow-400';
    }
  };

  return (
    <Card className="border-teal-500/20 bg-gradient-to-br from-card to-teal-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <ClockIcon size={20} className="text-teal-400" />
          Confidence Timeline
          <Badge variant="outline" className="ml-auto text-xs bg-teal-500/10 text-teal-400 border-teal-500/30">
            24h
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Evolução da confiança nas últimas 24 horas
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {loading ? (
          <ToolPlaceholder rows={3} rowHeight={96} message="Montando timeline…" hint="Avaliando janelas de confiança" />
        ) : timelineData.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <ClockIcon size={40} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Sem dados de timeline</p>
            <p className="text-xs">O histórico de confiança aparecerá aqui</p>
          </div>
        ) : (
          timelineData.map((data) => (
            <div
              key={data.predictionId}
              className="p-3 rounded-lg bg-background/50 border border-border/50"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {data.homeTeam} vs {data.awayTeam}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{data.market}</p>
                </div>
                <div className="flex items-center gap-1">
                  {getTrendIcon(data.trend)}
                  <span className={`text-sm font-bold ${getTrendColor(data.trend)}`}>
                    {data.changePercent > 0 ? '+' : ''}{data.changePercent.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Mini chart */}
              <div className="h-12">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.history}>
                    <defs>
                      <linearGradient id={`gradient-${data.predictionId}`} x1="0" y1="0" x2="0" y2="1">
                        <stop 
                          offset="0%" 
                          stopColor={data.trend === 'up' ? '#22c55e' : data.trend === 'down' ? '#ef4444' : '#eab308'} 
                          stopOpacity={0.3}
                        />
                        <stop 
                          offset="100%" 
                          stopColor={data.trend === 'up' ? '#22c55e' : data.trend === 'down' ? '#ef4444' : '#eab308'} 
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="probability"
                      stroke={data.trend === 'up' ? '#22c55e' : data.trend === 'down' ? '#ef4444' : '#eab308'}
                      fill={`url(#gradient-${data.predictionId})`}
                      strokeWidth={2}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                      formatter={(value: number) => [`${value.toFixed(1)}%`, 'Confiança']}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                <span>Início: {data.history[0]?.probability.toFixed(0)}%</span>
                <span className="font-medium text-foreground">
                  Atual: {data.currentProbability.toFixed(0)}%
                </span>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
