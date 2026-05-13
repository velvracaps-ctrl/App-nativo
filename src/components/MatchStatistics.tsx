import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMatchStatistics } from "@/hooks/useMatchStatistics";
import { TrendUpIcon, TrendDownIcon, AlertIcon, ActivityLineIcon, ShieldIcon } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedHeadToHead } from "@/components/AnimatedHeadToHead";

interface MatchStatisticsProps {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
}

export const MatchStatistics = ({ matchId, homeTeam, awayTeam }: MatchStatisticsProps) => {
  const { statistics, loading } = useMatchStatistics(matchId);

  if (loading) {
    return (
      <Card className="p-6">
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </Card>
    );
  }

  if (!statistics) {
    return (
      <Card className="p-6 text-center">
        <AlertIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground" size={32} />
        <p className="text-sm text-muted-foreground">
          Estatísticas detalhadas não disponíveis para esta partida
        </p>
      </Card>
    );
  }

  const getFormIcon = (result: string) => {
    if (result === 'W') return <div className="w-2 h-2 rounded-full bg-primary" />;
    if (result === 'D') return <div className="w-2 h-2 rounded-full bg-secondary" />;
    return <div className="w-2 h-2 rounded-full bg-destructive" />;
  };

  const totalGames = statistics.home_wins + statistics.away_wins + statistics.draws;

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
        <ActivityLineIcon className="h-5 w-5 text-primary" size={20} />
        Estatísticas Detalhadas
      </h3>

      {/* Head to Head Animado - Importar componente */}
      <div className="mb-6">
        <AnimatedHeadToHead
          homeTeam={homeTeam}
          awayTeam={awayTeam}
          homeWins={statistics.home_wins}
          awayWins={statistics.away_wins}
          draws={statistics.draws}
        />
      </div>

      {/* Forma Recente */}
      {(statistics.home_recent_form || statistics.away_recent_form) && (
        <div className="mb-6">
          <h4 className="text-sm font-semibold mb-3 text-muted-foreground">
            FORMA RECENTE (Últimos 5 jogos)
          </h4>
          <div className="space-y-3">
            {statistics.home_recent_form && (
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">{homeTeam}</span>
                <div className="flex gap-1">
                  {statistics.home_recent_form.split('').map((result, idx) => (
                    <div key={idx} className="flex items-center justify-center w-6 h-6">
                      {getFormIcon(result)}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {statistics.away_recent_form && (
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">{awayTeam}</span>
                <div className="flex gap-1">
                  {statistics.away_recent_form.split('').map((result, idx) => (
                    <div key={idx} className="flex items-center justify-center w-6 h-6">
                      {getFormIcon(result)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Médias de Gols */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold mb-3 text-muted-foreground">
          MÉDIA DE GOLS
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground font-medium">{homeTeam}</div>
            <div className="flex items-center gap-2">
              <TrendUpIcon className="h-4 w-4 text-primary" size={16} />
              <span className="text-sm">Marcados: {statistics.home_goals_scored_avg?.toFixed(1) || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendDownIcon className="h-4 w-4 text-destructive" size={16} />
              <span className="text-sm">Sofridos: {statistics.home_goals_conceded_avg?.toFixed(1) || 'N/A'}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground font-medium">{awayTeam}</div>
            <div className="flex items-center gap-2">
              <TrendUpIcon className="h-4 w-4 text-primary" size={16} />
              <span className="text-sm">Marcados: {statistics.away_goals_scored_avg?.toFixed(1) || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendDownIcon className="h-4 w-4 text-destructive" size={16} />
              <span className="text-sm">Sofridos: {statistics.away_goals_conceded_avg?.toFixed(1) || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lesões e Suspensões */}
      {((statistics.home_injuries && statistics.home_injuries.length > 0) ||
        (statistics.away_injuries && statistics.away_injuries.length > 0) ||
        (statistics.home_suspensions && statistics.home_suspensions.length > 0) ||
        (statistics.away_suspensions && statistics.away_suspensions.length > 0)) && (
        <div>
          <h4 className="text-sm font-semibold mb-3 text-muted-foreground flex items-center gap-2">
            <ShieldIcon size={16} />
            DESFALQUES
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs text-muted-foreground font-medium">{homeTeam}</div>
              {statistics.home_injuries && statistics.home_injuries.length > 0 && (
                <div className="space-y-1">
                  {statistics.home_injuries.map((player, idx) => (
                    <Badge key={idx} variant="destructive" className="text-xs">
                      {player} (Lesionado)
                    </Badge>
                  ))}
                </div>
              )}
              {statistics.home_suspensions && statistics.home_suspensions.length > 0 && (
                <div className="space-y-1">
                  {statistics.home_suspensions.map((player, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {player} (Suspenso)
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="text-xs text-muted-foreground font-medium">{awayTeam}</div>
              {statistics.away_injuries && statistics.away_injuries.length > 0 && (
                <div className="space-y-1">
                  {statistics.away_injuries.map((player, idx) => (
                    <Badge key={idx} variant="destructive" className="text-xs">
                      {player} (Lesionado)
                    </Badge>
                  ))}
                </div>
              )}
              {statistics.away_suspensions && statistics.away_suspensions.length > 0 && (
                <div className="space-y-1">
                  {statistics.away_suspensions.map((player, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {player} (Suspenso)
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};