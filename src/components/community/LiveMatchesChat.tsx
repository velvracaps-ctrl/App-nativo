import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageIcon, UsersIcon, ChevronRightIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import MatchLiveChat from './MatchLiveChat';

// Local icon definition
const RadioIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8.5 8.5C7.5 9.5 7 11 7 12.5C7 14 7.5 15.5 8.5 16.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M15.5 8.5C16.5 9.5 17 11 17 12.5C17 14 16.5 15.5 15.5 16.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M6 6C4.5 7.5 3.5 9.5 3.5 12C3.5 14.5 4.5 16.5 6 18" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M18 6C19.5 7.5 20.5 9.5 20.5 12C20.5 14.5 19.5 16.5 18 18" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface Match {
  id: string;
  home_team: string;
  away_team: string;
  home_team_logo?: string | null;
  away_team_logo?: string | null;
  home_score?: number | null;
  away_score?: number | null;
  status: string;
  league: string;
}

const LiveMatchesChat: React.FC = () => {
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [minimized, setMinimized] = useState(false);

  // Fetch live/upcoming matches - OTIMIZADO para tempo real
  const { data: matches = [], isLoading } = useQuery({
    queryKey: ['live-matches-chat'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .in('status', ['live', 'in_progress', 'upcoming'])
        .order('match_date', { ascending: true })
        .limit(20);

      if (error) throw error;
      return data || [];
    },
    staleTime: 5000,
    refetchInterval: 10000, // Refresh every 10 seconds
    refetchOnWindowFocus: true,
  });

  // Fetch message counts for each match
  const { data: messageCounts = {} } = useQuery({
    queryKey: ['chat-message-counts', matches.map(m => m.id)],
    queryFn: async () => {
      if (!matches.length) return {};

      const counts: Record<string, number> = {};
      
      for (const match of matches) {
        const { count } = await supabase
          .from('match_chat_messages')
          .select('*', { count: 'exact', head: true })
          .eq('match_id', match.id);
        
        counts[match.id] = count || 0;
      }

      return counts;
    },
    enabled: matches.length > 0,
    staleTime: 30000,
  });

  const liveMatches = useMemo(() => 
    matches.filter(m => m.status === 'live' || m.status === 'in_progress'),
    [matches]
  );

  const upcomingMatches = useMemo(() =>
    matches.filter(m => m.status === 'upcoming'),
    [matches]
  );

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <RadioIcon className="text-red-500 animate-pulse" size={20} />
          <h3 className="font-semibold">Chat ao Vivo</h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse h-16 bg-muted rounded-lg" />
          ))}
        </div>
      </Card>
    );
  }

  if (matches.length === 0) {
    return (
      <Card className="p-6 text-center">
        <MessageIcon className="mx-auto mb-3 text-muted-foreground/40" size={40} />
        <h3 className="font-semibold mb-1">Nenhuma partida ao vivo</h3>
        <p className="text-sm text-muted-foreground">
          Os chats estarão disponíveis quando houver partidas ao vivo.
        </p>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative">
            <RadioIcon className="text-red-500" size={20} />
            {liveMatches.length > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </div>
          <div>
            <h3 className="font-semibold">Chat ao Vivo</h3>
            <p className="text-xs text-muted-foreground">
              {liveMatches.length} ao vivo • {upcomingMatches.length} em breve
            </p>
          </div>
        </div>

        <ScrollArea className="h-[300px]">
          <div className="space-y-2">
            {/* Live matches first */}
            {liveMatches.map(match => (
              <MatchChatItem
                key={match.id}
                match={match}
                messageCount={messageCounts[match.id] || 0}
                isLive
                onClick={() => {
                  setSelectedMatch(match);
                  setMinimized(false);
                }}
              />
            ))}

            {/* Then upcoming */}
            {upcomingMatches.map(match => (
              <MatchChatItem
                key={match.id}
                match={match}
                messageCount={messageCounts[match.id] || 0}
                onClick={() => {
                  setSelectedMatch(match);
                  setMinimized(false);
                }}
              />
            ))}
          </div>
        </ScrollArea>
      </Card>

      {/* Chat Modal/Overlay */}
      {selectedMatch && (
        <div className="fixed bottom-4 right-2 sm:right-4 w-full sm:w-96 max-w-[calc(100vw-1rem)] z-50">
          <MatchLiveChat
            match={selectedMatch}
            minimized={minimized}
            onToggleMinimize={() => setMinimized(!minimized)}
            onClose={() => setSelectedMatch(null)}
          />
        </div>
      )}
    </>
  );
};

interface MatchChatItemProps {
  match: Match;
  messageCount: number;
  isLive?: boolean;
  onClick: () => void;
}

const MatchChatItem: React.FC<MatchChatItemProps> = ({
  match,
  messageCount,
  isLive,
  onClick
}) => {
  return (
    <button
      onClick={onClick}
      className={`w-full p-3 rounded-lg text-left transition-colors ${
        isLive 
          ? 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/20' 
          : 'bg-muted/50 hover:bg-muted'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {isLive && (
              <Badge variant="destructive" className="text-[10px] h-4 px-1.5 gap-0.5">
                <RadioIcon size={8} />
                LIVE
              </Badge>
            )}
            <span className="text-xs text-muted-foreground truncate">
              {match.league}
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="truncate">{match.home_team}</span>
            {isLive && (
              <span className="text-primary font-bold">
                {match.home_score ?? 0} - {match.away_score ?? 0}
              </span>
            )}
            <span className="text-muted-foreground">vs</span>
            <span className="truncate">{match.away_team}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-2">
          {messageCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageIcon size={12} />
              {messageCount}
            </div>
          )}
          <ChevronRightIcon className="text-muted-foreground" size={16} />
        </div>
      </div>
    </button>
  );
};

export default LiveMatchesChat;
