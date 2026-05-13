import { EnhancedMatchCard } from './EnhancedMatchCard';
import { useEffect, useRef, useState } from 'react';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Match {
  id: string;
  home_team: string;
  away_team: string;
  home_team_logo: string;
  away_team_logo: string;
  league: string;
  match_date: string;
  status: "live" | "upcoming" | "finished";
  home_score?: number | null;
  away_score?: number | null;
  elapsed?: number | null;
}

interface MatchPrediction {
  market: string;
  probability: number;
  trend: "up" | "down";
  odds?: number;
  decision?: string | null;
}

interface VirtualizedMatchGridProps {
  matches: Match[];
  matchPredictions: Record<string, MatchPrediction[]>;
  hasAccess: boolean;
}

// Função para determinar o período do dia
const getTimePeriod = (hour: number): string => {
  if (hour >= 5 && hour < 12) return "🌅"; // Manhã
  if (hour >= 12 && hour < 18) return "☀️"; // Tarde
  return "🌙"; // Noite
};

// Função para formatar a data de forma amigável
const formatMatchTime = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    const time = format(date, "HH:mm", { locale: ptBR });
    const hour = date.getHours();
    const period = getTimePeriod(hour);
    
    if (isToday(date)) {
      return `Hoje ${time} ${period}`;
    }
    
    if (isTomorrow(date)) {
      return `Amanhã ${time} ${period}`;
    }
    
    // Para datas futuras ou passadas, mostrar dia/mês
    return `${format(date, "dd/MM", { locale: ptBR })} ${time} ${period}`;
  } catch {
    return dateString;
  }
};

// Componente otimizado que renderiza apenas itens visíveis usando Intersection Observer
export const VirtualizedMatchGrid = ({
  matches,
  matchPredictions,
  hasAccess
}: VirtualizedMatchGridProps) => {
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sentinelRef.current || matches.length <= 20) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleRange.end < matches.length) {
          setVisibleRange(prev => ({
            ...prev,
            end: Math.min(prev.end + 10, matches.length)
          }));
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [matches.length, visibleRange.end]);

  // Renderizar normalmente para listas pequenas
  if (matches.length <= 20) {
    return (
      <div className="grid gap-3 md:grid-cols-2 w-full min-w-0" style={{ maxWidth: '100%' }}>
        {matches.map((match, index) => {
          const predictions = matchPredictions[match.id] || [];
          const homeScore = match.home_score ?? 0;
          const awayScore = match.away_score ?? 0;
          
          return (
            <div 
              key={match.id}
              style={{ animationDelay: `${index * 50}ms` }}
              className="animate-fade-in"
            >
              <EnhancedMatchCard
                id={match.id}
                homeTeam={match.home_team}
                awayTeam={match.away_team}
                homeTeamLogo={match.home_team_logo}
                awayTeamLogo={match.away_team_logo}
                league={match.league}
                time={formatMatchTime(match.match_date)}
                status={match.status}
                predictions={predictions}
                homeScore={homeScore}
                awayScore={awayScore}
                elapsed={match.elapsed}
              />
            </div>
          );
        })}
      </div>
    );
  }

  // Renderizar com lazy loading para listas grandes
  const visibleMatches = matches.slice(visibleRange.start, visibleRange.end);
  
  return (
    <div ref={containerRef} className="w-full min-w-0" style={{ maxWidth: '100%' }}>
      <div className="grid gap-3 md:grid-cols-2 w-full min-w-0">
        {visibleMatches.map((match, index) => {
          const predictions = matchPredictions[match.id] || [];
          const homeScore = match.home_score ?? 0;
          const awayScore = match.away_score ?? 0;
          
          return (
            <div 
              key={match.id}
              style={{ animationDelay: `${index * 50}ms` }}
              className="animate-fade-in"
            >
              <EnhancedMatchCard
                id={match.id}
                homeTeam={match.home_team}
                awayTeam={match.away_team}
                homeTeamLogo={match.home_team_logo}
                awayTeamLogo={match.away_team_logo}
                league={match.league}
                time={formatMatchTime(match.match_date)}
                status={match.status}
                predictions={predictions}
                homeScore={homeScore}
                awayScore={awayScore}
                elapsed={match.elapsed}
              />
            </div>
          );
        })}
      </div>
      {visibleRange.end < matches.length && (
        <div ref={sentinelRef} className="h-10 flex items-center justify-center">
          <div className="text-sm text-muted-foreground">Carregando mais...</div>
        </div>
      )}
    </div>
  );
};