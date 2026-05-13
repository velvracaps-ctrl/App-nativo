import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SearchIcon, TrophyIcon, FlameIcon, TrendUpIcon, CloseIcon, ZapIcon } from '@/components/icons';
import { useHeadToHead } from '@/hooks/useHeadToHead';
import { useCommunityProfiles } from '@/hooks/useCommunityProfiles';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

// Local icon definitions
const SwordsIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14.5 17.5L3 6V3H6L17.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13 19L19 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M16 16L21 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M9.5 17.5L21 6V3H18L6.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M11 19L5 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M8 16L3 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const CrownIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M2 17L12 4l10 13H2z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 21h14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <circle cx="12" cy="14" r="2" fill="currentColor"/>
  </svg>
);

const HeadToHeadComparison: React.FC = () => {
  const { user } = useAuth();
  const [selectedOpponent, setSelectedOpponent] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Search for users
  const { data: searchResults = [] } = useQuery({
    queryKey: ['user-search', searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 2) return [];
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .neq('id', user?.id || '')
        .or(`full_name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`)
        .limit(5);
      
      if (error) throw error;
      return data || [];
    },
    enabled: searchQuery.length >= 2,
  });

  // Get opponents from previous battles
  const { data: previousOpponents = [] } = useQuery({
    queryKey: ['previous-opponents', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('battles')
        .select('challenger_id, opponent_id')
        .eq('status', 'completed')
        .or(`challenger_id.eq.${user.id},opponent_id.eq.${user.id}`);
      
      if (error) throw error;
      
      // Extract unique opponent IDs
      const opponentIds = new Set<string>();
      (data || []).forEach(battle => {
        if (battle.challenger_id === user.id && battle.opponent_id) {
          opponentIds.add(battle.opponent_id);
        } else if (battle.opponent_id === user.id) {
          opponentIds.add(battle.challenger_id);
        }
      });
      
      return Array.from(opponentIds);
    },
    enabled: !!user,
  });

  const { stats, isLoading } = useHeadToHead(user?.id, selectedOpponent || undefined);
  
  const allUserIds = [
    user?.id,
    selectedOpponent,
    ...previousOpponents
  ].filter(Boolean) as string[];
  
  const { getDisplayName, getInitials } = useCommunityProfiles(allUserIds);

  const handleSelectOpponent = (opponentId: string) => {
    setSelectedOpponent(opponentId);
    setShowSearch(false);
    setSearchQuery('');
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <SwordsIcon className="h-5 w-5 text-primary" />
          Comparação Head-to-Head
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Opponent Selection */}
        {!selectedOpponent ? (
          <div className="space-y-4">
            {/* Search Input */}
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar jogador..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Resultados da busca</p>
                {searchResults.map((result) => (
                  <Button
                    key={result.id}
                    variant="outline"
                    className="w-full justify-start gap-3"
                    onClick={() => handleSelectOpponent(result.id)}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {result.full_name?.slice(0, 2).toUpperCase() || result.email?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span>{result.full_name || result.email}</span>
                  </Button>
                ))}
              </div>
            )}

            {/* Previous Opponents */}
            {previousOpponents.length > 0 && !searchQuery && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Oponentes anteriores</p>
                <div className="grid grid-cols-2 gap-2">
                  {previousOpponents.slice(0, 6).map((opponentId) => (
                    <Button
                      key={opponentId}
                      variant="outline"
                      size="sm"
                      className="justify-start gap-2"
                      onClick={() => handleSelectOpponent(opponentId)}
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {getInitials(opponentId)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate text-xs">
                        {getDisplayName(opponentId)}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {previousOpponents.length === 0 && !searchQuery && (
              <div className="text-center py-8 text-muted-foreground">
                <SwordsIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>Nenhum confronto anterior</p>
                <p className="text-sm">Busque um jogador para comparar</p>
              </div>
            )}
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <>
            {/* Selected Opponent Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                  <AvatarFallback>{getInitials(selectedOpponent)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{getDisplayName(selectedOpponent)}</p>
                  <p className="text-xs text-muted-foreground">
                    {stats.totalMatches} confrontos
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedOpponent(null)}
              >
                <CloseIcon className="h-4 w-4" />
              </Button>
            </div>

            {stats.totalMatches === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <SwordsIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>Nenhum confronto direto</p>
                <p className="text-sm">Vocês ainda não batalharam!</p>
              </div>
            ) : (
              <>
                {/* VS Display */}
                <div className="grid grid-cols-3 gap-4 items-center py-4">
                  {/* You */}
                  <div className="text-center">
                    <Avatar className="h-16 w-16 mx-auto mb-2 ring-4 ring-green-500/30">
                      <AvatarFallback className="text-lg bg-green-500/20">
                        {user?.email?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <p className="font-bold text-lg">Você</p>
                    <Badge variant="outline" className="mt-1 bg-green-500/10 text-green-500 border-green-500/30">
                      {stats.player1WinRate.toFixed(0)}% Win
                    </Badge>
                  </div>

                  {/* Center Stats */}
                  <div className="text-center">
                    <div className="bg-gradient-to-br from-primary/20 to-primary/10 rounded-full p-4 inline-block mb-2">
                      <SwordsIcon className="h-8 w-8 text-primary" />
                    </div>
                    <div className="flex items-center justify-center gap-2 text-2xl font-black">
                      <span className="text-green-500">{stats.player1Wins}</span>
                      <span className="text-muted-foreground">-</span>
                      <span className="text-red-500">{stats.player2Wins}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {stats.totalMatches} batalhas
                    </p>
                  </div>

                  {/* Opponent */}
                  <div className="text-center">
                    <Avatar className="h-16 w-16 mx-auto mb-2 ring-4 ring-red-500/30">
                      <AvatarFallback className="text-lg bg-red-500/20">
                        {getInitials(selectedOpponent)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="font-bold text-lg truncate">
                      {getDisplayName(selectedOpponent).split(' ')[0]}
                    </p>
                    <Badge variant="outline" className="mt-1 bg-red-500/10 text-red-500 border-red-500/30">
                      {stats.player2WinRate.toFixed(0)}% Win
                    </Badge>
                  </div>
                </div>

                <Separator />

                {/* Detailed Stats */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Earnings Comparison */}
                  <div className="p-4 bg-gradient-to-br from-green-500/10 to-emerald-500/5 rounded-xl border border-green-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendUpIcon className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-muted-foreground">Seus ganhos</span>
                    </div>
                    <p className="text-xl font-bold text-green-500">+{stats.player1Earnings}</p>
                  </div>

                  <div className="p-4 bg-gradient-to-br from-red-500/10 to-rose-500/5 rounded-xl border border-red-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendUpIcon className="h-4 w-4 text-red-500" />
                      <span className="text-sm text-muted-foreground">Ganhos dele</span>
                    </div>
                    <p className="text-xl font-bold text-red-500">+{stats.player2Earnings}</p>
                  </div>
                </div>

                {/* Streaks */}
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl">
                  <div className="flex items-center gap-2">
                    <FlameIcon className="h-5 w-5 text-orange-500" />
                    <span className="text-sm">Sequência atual</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {stats.player1CurrentStreak > 0 && (
                      <Badge className="bg-green-500">
                        Você: {stats.player1CurrentStreak}
                      </Badge>
                    )}
                    {stats.player2CurrentStreak > 0 && (
                      <Badge className="bg-red-500">
                        {getDisplayName(selectedOpponent).split(' ')[0]}: {stats.player2CurrentStreak}
                      </Badge>
                    )}
                    {stats.player1CurrentStreak === 0 && stats.player2CurrentStreak === 0 && (
                      <span className="text-muted-foreground text-sm">Empate técnico</span>
                    )}
                  </div>
                </div>

                {/* Last 5 Results */}
                {stats.lastFiveResults.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Últimos confrontos</p>
                    <div className="flex gap-1">
                      {stats.lastFiveResults.map((result, index) => (
                        <Badge
                          key={index}
                          className={`w-10 h-10 p-0 flex items-center justify-center text-xs font-bold ${
                            result === 'P1'
                              ? 'bg-green-500 hover:bg-green-600'
                              : 'bg-red-500 hover:bg-red-600'
                          }`}
                        >
                          {result === 'P1' ? 'V' : 'D'}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Biggest Stake */}
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-lg border border-yellow-500/20">
                  <div className="flex items-center gap-2">
                    <ZapIcon className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Maior stake</span>
                  </div>
                  <span className="font-bold text-yellow-500">{stats.biggestStake} moedas</span>
                </div>

                {/* Challenge Button */}
                <Button asChild className="w-full gap-2" variant="default">
                  <Link to="/community">
                    <SwordsIcon className="h-4 w-4" />
                    Desafiar Novamente
                  </Link>
                </Button>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default HeadToHeadComparison;
