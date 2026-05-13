import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertIcon, TrendDownIcon, UsersIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

// Local icon for UserX (not in proprietary set)
const UserXIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("text-current", className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="8.5" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <line x1="18" y1="8" x2="23" y2="13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <line x1="23" y1="8" x2="18" y2="13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToolCache } from "@/hooks/useToolCache";
import { CacheNotice } from "./CacheNotice";
import { ToolPlaceholder } from "./ToolPlaceholder";

interface InjuryImpact {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  homeInjuries: string[];
  awayInjuries: string[];
  homeImpactScore: number;
  awayImpactScore: number;
  recommendation: string;
  severity: 'high' | 'medium' | 'low';
}

export const InjuryImpactScore = () => {
  const { data: injuries, setData: setInjuries, savedAt, fromCache } =
    useToolCache<InjuryImpact[]>("injury-impact", []);
  const [loading, setLoading] = useState(injuries.length === 0);

  useEffect(() => {
    const fetchInjuries = async () => {
      try {
        const { data: matches } = await supabase
          .from('matches')
          .select(`
            *,
            match_statistics(
              home_injuries,
              away_injuries,
              home_suspensions,
              away_suspensions
            )
          `)
          .gte('match_date', new Date().toISOString())
          .order('match_date', { ascending: true })
          .limit(15);

        if (matches) {
          const processed: InjuryImpact[] = matches
            .filter(m => m.match_statistics?.[0])
            .map(match => {
              const stats = match.match_statistics[0];
              const homeInjuries = [
                ...(stats.home_injuries || []),
                ...(stats.home_suspensions || []),
              ];
              const awayInjuries = [
                ...(stats.away_injuries || []),
                ...(stats.away_suspensions || []),
              ];

              // Calculate impact score (simplified - in production would use player importance)
              // Each injury reduces team strength by ~5-15%
              const homeImpactScore = Math.min(homeInjuries.length * 8, 40);
              const awayImpactScore = Math.min(awayInjuries.length * 8, 40);

              // Determine severity based on total impact
              const totalImpact = homeImpactScore + awayImpactScore;
              const severity: 'high' | 'medium' | 'low' = totalImpact > 30 ? 'high' : totalImpact > 15 ? 'medium' : 'low';

              // Generate recommendation
              let recommendation = '';
              if (homeImpactScore > awayImpactScore + 10) {
                recommendation = `${match.away_team} favorecido (-${homeImpactScore}% força ${match.home_team})`;
              } else if (awayImpactScore > homeImpactScore + 10) {
                recommendation = `${match.home_team} favorecido (-${awayImpactScore}% força ${match.away_team})`;
              } else if (homeImpactScore > 0 || awayImpactScore > 0) {
                recommendation = 'Considere Under gols (times enfraquecidos)';
              } else {
                recommendation = 'Sem impacto significativo de desfalques';
              }

              return {
                matchId: match.id,
                homeTeam: match.home_team,
                awayTeam: match.away_team,
                homeInjuries,
                awayInjuries,
                homeImpactScore,
                awayImpactScore,
                recommendation,
                severity,
              };
            })
            .filter(i => i.homeInjuries.length > 0 || i.awayInjuries.length > 0);

          setInjuries(processed.slice(0, 6));
        }
      } catch (error) {
        console.error('Error fetching injuries:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInjuries();
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'medium': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      default: return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
    }
  };

  return (
    <Card className="border-rose-500/20 bg-gradient-to-br from-card to-rose-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <UserXIcon size={20} className="text-rose-400" />
          Injury Impact Score
          <Badge variant="outline" className="ml-auto text-xs bg-rose-500/10 text-rose-400 border-rose-500/30">
            Desfalques
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Impacto de lesões e suspensões nas probabilidades
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {loading ? (
          <ToolPlaceholder rows={3} rowHeight={96} message="Avaliando elenco…" hint="Cruzando lesões e impacto" />
        ) : injuries.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <UserXIcon size={40} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum desfalque reportado</p>
            <p className="text-xs">Lesões e suspensões aparecerão aqui</p>
          </div>
        ) : (
          injuries.map((injury) => (
            <div
              key={injury.matchId}
              className={`p-3 rounded-lg border ${getSeverityColor(injury.severity)}`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="text-sm font-medium truncate">
                  {injury.homeTeam} vs {injury.awayTeam}
                </p>
                <Badge className={`text-xs ${getSeverityColor(injury.severity)}`}>
                  {injury.severity === 'high' ? 'Alto Impacto' : 
                   injury.severity === 'medium' ? 'Médio' : 'Baixo'}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-2">
                {/* Home injuries */}
                <div className="p-2 rounded bg-background/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium truncate">{injury.homeTeam}</span>
                    {injury.homeImpactScore > 0 && (
                      <span className="text-xs text-red-400 flex items-center gap-1">
<TrendDownIcon size={12} />
                        -{injury.homeImpactScore}%
                      </span>
                    )}
                  </div>
                  {injury.homeInjuries.length > 0 ? (
                    <div className="space-y-1">
                      {injury.homeInjuries.slice(0, 3).map((player, i) => (
                        <p key={i} className="text-xs text-muted-foreground truncate">
                          • {player}
                        </p>
                      ))}
                      {injury.homeInjuries.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{injury.homeInjuries.length - 3} mais
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-green-400">Elenco completo</p>
                  )}
                </div>

                {/* Away injuries */}
                <div className="p-2 rounded bg-background/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium truncate">{injury.awayTeam}</span>
                    {injury.awayImpactScore > 0 && (
                      <span className="text-xs text-red-400 flex items-center gap-1">
                        <TrendDownIcon size={12} />
                        -{injury.awayImpactScore}%
                      </span>
                    )}
                  </div>
                  {injury.awayInjuries.length > 0 ? (
                    <div className="space-y-1">
                      {injury.awayInjuries.slice(0, 3).map((player, i) => (
                        <p key={i} className="text-xs text-muted-foreground truncate">
                          • {player}
                        </p>
                      ))}
                      {injury.awayInjuries.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{injury.awayInjuries.length - 3} mais
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-green-400">Elenco completo</p>
                  )}
                </div>
              </div>

              <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20">
                <p className="text-xs flex items-center gap-1">
                  <AlertIcon size={12} />
                  {injury.recommendation}
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
