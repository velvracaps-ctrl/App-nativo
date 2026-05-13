import { Badge } from "@/components/ui/badge";
import { MatchCard } from "@/components/MatchCard";
import type { Prediction } from "@/hooks/useMatches";
import { ChevronDownIcon, ChevronUpIcon } from "@/components/icons";
import { useState } from "react";

interface LeagueSectionProps {
  leagueName: string;
  leagueLogo?: string;
  matches: any[];
  matchPredictions: Record<string, Prediction[]>;
  status: 'live' | 'upcoming' | 'finished';
}

// Função para obter emoji da liga
const getLeagueEmoji = (leagueName: string): string => {
  const name = leagueName.toLowerCase();
  
  // Brasileiros
  if (name.includes('brasileirão') || name.includes('brasileiro') || name.includes('série')) return '🇧🇷';
  if (name.includes('copa do brasil')) return '🏆';
  
  // Europa
  if (name.includes('champions league') || name.includes('uefa')) return '⭐';
  if (name.includes('premier league') || name.includes('england')) return '🏴󠁧󠁢󠁥󠁮󠁧󠁿';
  if (name.includes('la liga') || name.includes('spain')) return '🇪🇸';
  if (name.includes('serie a') && name.includes('italy')) return '🇮🇹';
  if (name.includes('bundesliga') || name.includes('germany')) return '🇩🇪';
  if (name.includes('ligue 1') || name.includes('france')) return '🇫🇷';
  if (name.includes('portugal') || name.includes('liga portugal')) return '🇵🇹';
  
  // Sul-América
  if (name.includes('libertadores')) return '🏆';
  if (name.includes('sul-americana')) return '🥈';
  if (name.includes('argentina')) return '🇦🇷';
  
  // Copa do Mundo
  if (name.includes('world cup') || name.includes('copa do mundo')) return '🌍';
  
  return '⚽';
};

// Função para obter cor de destaque da liga
const getLeagueColor = (leagueName: string): string => {
  const name = leagueName.toLowerCase();
  
  if (name.includes('brasileirão') || name.includes('brasileiro')) return 'from-green-500/20 to-yellow-500/20 border-green-500/40';
  if (name.includes('champions league')) return 'from-blue-500/20 to-purple-500/20 border-blue-500/40';
  if (name.includes('premier league')) return 'from-purple-500/20 to-pink-500/20 border-purple-500/40';
  if (name.includes('la liga')) return 'from-red-500/20 to-yellow-500/20 border-red-500/40';
  if (name.includes('libertadores')) return 'from-orange-500/20 to-red-500/20 border-orange-500/40';
  
  return 'from-primary/10 to-accent/10 border-primary/30';
};

export const LeagueSection = ({ 
  leagueName, 
  leagueLogo, 
  matches, 
  matchPredictions,
  status 
}: LeagueSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const emoji = getLeagueEmoji(leagueName);
  const colorClass = getLeagueColor(leagueName);

  return (
    <div className="space-y-4">
      {/* League Header - Mais atrativo */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full group"
      >
        <div className={`flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r ${colorClass} border hover:shadow-lg transition-all duration-300 hover:scale-[1.005]`}>
          {/* League Icon/Logo */}
          <div className="relative">
            <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center overflow-hidden shadow-md border border-border">
              {leagueLogo ? (
                <img 
                  src={leagueLogo} 
                  alt={leagueName}
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    e.currentTarget.classList.add('hidden');
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <span className={`text-xl ${leagueLogo ? 'hidden' : ''}`}>{emoji}</span>
            </div>
            {/* Indicator de status */}
            {status === 'live' && (
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse border border-background" />
            )}
          </div>

          {/* League Info */}
          <div className="flex-1 text-left">
            <h3 className="font-semibold text-base group-hover:text-primary transition-colors flex items-center gap-2">
              {leagueName}
              {status === 'live' && (
                <Badge variant="destructive" className="animate-pulse text-xs px-1.5 py-0 h-5">
                  LIVE
                </Badge>
              )}
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-xs text-muted-foreground">
                {matches.length} {matches.length === 1 ? 'partida' : 'partidas'}
              </p>
              {status === 'upcoming' && matches.length > 0 && (
                <Badge variant="outline" className="text-xs px-1.5 py-0 h-4">
                  Próximos
                </Badge>
              )}
            </div>
          </div>

          {/* Badge & Chevron */}
          <div className="flex items-center gap-2">
            <div className="bg-card/80 backdrop-blur-sm rounded-full px-3 py-1 shadow-sm">
              <span className="font-semibold text-sm">{matches.length}</span>
            </div>
            {isExpanded ? (
              <ChevronUpIcon size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
            ) : (
              <ChevronDownIcon size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
            )}
          </div>
        </div>
      </button>

      {/* Matches Grid com animação */}
      {isExpanded && (
        <div className="grid gap-4 md:grid-cols-2 pl-3 animate-in fade-in slide-in-from-top-2 duration-300">
          {matches.map((match) => {
            const predictions = matchPredictions[match.id] || [];
            const matchDate = new Date(match.match_date);
            const time = matchDate.toLocaleTimeString('pt-BR', { 
              hour: '2-digit', 
              minute: '2-digit',
              timeZone: 'America/Sao_Paulo'
            });
            const date = matchDate.toLocaleDateString('pt-BR', { 
              weekday: 'short', 
              day: '2-digit', 
              month: 'short',
              timeZone: 'America/Sao_Paulo'
            });
            
            return (
              <MatchCard 
                key={match.id}
                id={match.id}
                homeTeam={match.home_team}
                awayTeam={match.away_team}
                homeTeamLogo={match.home_team_logo || ''}
                awayTeamLogo={match.away_team_logo || ''}
                league={match.league}
                time={time}
                date={date}
                status={status}
                elapsed={match.elapsed}
                period={match.period}
                homeScore={match.home_score || 0}
                awayScore={match.away_score || 0}
                goalsHome={match.goals_home || []}
                goalsAway={match.goals_away || []}
                cardsHome={match.cards_home || []}
                cardsAway={match.cards_away || []}
                predictions={predictions.map(pred => ({
                  market: pred.market_name,
                  probability: Math.round(pred.probability * 100),
                  trend: pred.probability >= 0.65 ? 'up' as const : 'down' as const
                }))}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
