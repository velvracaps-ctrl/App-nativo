import React from 'react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TrophyIcon, DollarIcon } from '@/components/icons';
import { useCommunityProfiles } from '@/hooks/useCommunityProfiles';
import FollowButton from './FollowButton';
import { cn } from '@/lib/utils';

// Local icon definitions
const CrownIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M2 17L12 4l10 13H2z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 21h14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <circle cx="12" cy="14" r="2" fill="currentColor"/>
  </svg>
);

const AwardIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface LeaderboardEntry {
  user_id: string;
  balance: number;
}

interface LeaderboardCardProps {
  leaderboard: LeaderboardEntry[];
  loading: boolean;
  currentUserId?: string;
}

const LeaderboardCard: React.FC<LeaderboardCardProps> = ({
  leaderboard,
  loading,
  currentUserId
}) => {
  const userIds = leaderboard.map(p => p.user_id);
  const { getDisplayName, getInitials, profiles } = useCommunityProfiles(userIds);

  if (loading) {
    return (
      <Card className="p-6">
        <div className="text-center py-8 text-muted-foreground">
          Carregando ranking...
        </div>
      </Card>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center py-12">
          <TrophyIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground/40" />
          <p className="text-muted-foreground">
            Nenhum analista registrado ainda. Seja o primeiro!
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-yellow-500/10 rounded-lg">
          <DollarIcon className="h-6 w-6 text-yellow-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold">Ranking de Saldo</h3>
          <p className="text-sm text-muted-foreground">Top analistas</p>
        </div>
      </div>

      <div className="space-y-3">
        {leaderboard.slice(0, 10).map((player, idx) => {
          const isCurrentUser = player.user_id === currentUserId;
          const profile = profiles[player.user_id];
          
          return (
            <div
              key={player.user_id}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                isCurrentUser 
                  ? 'bg-primary/10 border border-primary/30' 
                  : idx < 3 
                    ? 'bg-muted/50' 
                    : 'hover:bg-muted/30'
              }`}
            >
              <div className="flex items-center justify-center w-8">
                {idx === 0 && <CrownIcon className="h-5 w-5 text-yellow-500" />}
                {idx === 1 && <AwardIcon className="h-5 w-5 text-gray-400" />}
                {idx === 2 && <AwardIcon className="h-5 w-5 text-amber-600" />}
                {idx > 2 && (
                  <span className="w-5 text-center font-bold text-muted-foreground">
                    {idx + 1}
                  </span>
                )}
              </div>

              <Avatar className="h-10 w-10">
                {profile?.avatar_url && <AvatarImage src={profile.avatar_url} />}
                <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                  {getInitials(player.user_id)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold truncate">
                    {getDisplayName(player.user_id)}
                    {isCurrentUser && <span className="text-primary ml-1">(você)</span>}
                  </span>
                  <FollowButton userId={player.user_id} size="sm" variant="ghost" showText={false} />
                </div>
              </div>

              <div className="text-right">
                <p className="font-bold text-green-500">
                  R$ {Number(player.balance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground">saldo</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default LeaderboardCard;
