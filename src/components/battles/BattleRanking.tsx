import React from 'react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { TrophyIcon } from '@/components/icons';
import { useCommunityProfiles } from '@/hooks/useCommunityProfiles';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

// Local icon definitions
const CrownIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M2 17L4 7L8 11L12 4L16 11L20 7L22 17H2Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"/>
    <path d="M4 20H20" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const AwardIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8.5 14L7 22L12 19L17 22L15.5 14" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"/>
  </svg>
);

const MedalIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="14" r="6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8 8L6 2H10L12 6L14 2H18L16 8" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"/>
  </svg>
);

interface RankingEntry {
  userId: string;
  wins: number;
  battles: number;
  earnings: number;
  winRate: string;
}

interface BattleRankingProps {
  ranking: RankingEntry[];
  loading?: boolean;
}

const BattleRanking: React.FC<BattleRankingProps> = ({ ranking, loading }) => {
  const { user } = useAuth();
  const userIds = ranking.map(r => r.userId);
  const { getDisplayName, getInitials } = useCommunityProfiles(userIds);

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <CrownIcon className="text-yellow-500" size={20} />;
      case 1:
        return <AwardIcon className="text-gray-400" size={20} />;
      case 2:
        return <MedalIcon className="text-orange-600" size={20} />;
      default:
        return (
          <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-muted-foreground">
            {index + 1}
          </span>
        );
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrophyIcon className="text-yellow-500" size={20} />
          Top Duelistas do Mês
        </h3>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <TrophyIcon className="text-yellow-500" size={20} />
        Top Duelistas do Mês
      </h3>
      
      {ranking.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <TrophyIcon className="mx-auto mb-3 opacity-30" size={48} />
          <p>Nenhuma batalha completada ainda</p>
          <p className="text-sm">Seja o primeiro a conquistar o ranking!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {ranking.map((entry, idx) => {
            const isCurrentUser = entry.userId === user?.id;
            
            return (
              <div 
                key={entry.userId} 
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  isCurrentUser 
                    ? 'bg-primary/10 ring-1 ring-primary/30' 
                    : 'bg-muted/30 hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center gap-2 w-8">
                  {getRankIcon(idx)}
                </div>
                
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {getInitials(entry.userId)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {isCurrentUser ? 'Você' : getDisplayName(entry.userId)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {entry.wins}/{entry.battles} vitórias
                  </p>
                </div>
                
                <div className="text-right">
                  <p className="font-bold text-sm">{entry.earnings.toLocaleString('pt-BR')}</p>
                  <p className="text-xs text-green-600">+{entry.winRate}%</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

export default BattleRanking;
