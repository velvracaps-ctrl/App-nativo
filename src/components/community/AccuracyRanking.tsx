import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TargetIcon, TrophyIcon, TrendUpIcon, CalendarIcon } from '@/components/icons';
import { useUserAccuracy, AccuracyPeriod } from '@/hooks/useUserAccuracy';
import { useCommunityProfiles } from '@/hooks/useCommunityProfiles';
import FollowButton from './FollowButton';
import { cn } from '@/lib/utils';

// Local icon definitions
const MedalIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M15.5 14.5L18 22l-6-2-6 2 2.5-7.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const AwardIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CalendarDaysIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <rect x="7" y="14" width="2" height="2" rx="0.5" fill="currentColor"/>
    <rect x="11" y="14" width="2" height="2" rx="0.5" fill="currentColor"/>
    <rect x="15" y="14" width="2" height="2" rx="0.5" fill="currentColor"/>
  </svg>
);

const InfinityIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface AccuracyRankingProps {
  currentUserId?: string;
}

const AccuracyRanking: React.FC<AccuracyRankingProps> = ({ currentUserId }) => {
  const [period, setPeriod] = useState<AccuracyPeriod>('week');
  const { data: accuracyData = [], isLoading, error } = useUserAccuracy(20, period);

  const userIds = useMemo(() => accuracyData.map(u => u.user_id), [accuracyData]);
  const { getDisplayName, getInitials, profiles } = useCommunityProfiles(userIds);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <TrophyIcon className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <MedalIcon className="h-5 w-5 text-gray-400" />;
      case 3:
        return <AwardIcon className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="w-5 text-center font-bold text-muted-foreground">{rank}</span>;
    }
  };

  const getAccuracyColor = (rate: number): string => {
    if (rate >= 70) return 'text-green-500';
    if (rate >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getPeriodLabel = () => {
    switch (period) {
      case 'week': return 'últimos 7 dias';
      case 'month': return 'últimos 30 dias';
      case 'all': return 'todo o período';
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <TargetIcon className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-bold">Ranking de Precisão</h3>
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="animate-pulse flex items-center gap-4">
              <div className="w-8 h-8 bg-muted rounded-full" />
              <div className="flex-1 h-4 bg-muted rounded" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6 text-center text-muted-foreground">
        Erro ao carregar ranking de precisão
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <TargetIcon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Ranking de Precisão</h3>
            <p className="text-sm text-muted-foreground">Top tipsters - {getPeriodLabel()}</p>
          </div>
        </div>
      </div>

      {/* Period Tabs */}
      <Tabs value={period} onValueChange={(v) => setPeriod(v as AccuracyPeriod)} className="mb-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="week" className="gap-1.5">
            <CalendarIcon className="h-3.5 w-3.5" />
            Semanal
          </TabsTrigger>
          <TabsTrigger value="month" className="gap-1.5">
            <CalendarDaysIcon className="h-3.5 w-3.5" />
            Mensal
          </TabsTrigger>
          <TabsTrigger value="all" className="gap-1.5">
            <InfinityIcon className="h-3.5 w-3.5" />
            Geral
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {accuracyData.length === 0 ? (
        <div className="py-8 text-center">
          <TargetIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground/40" />
          <h4 className="font-semibold mb-2">Nenhum dado ainda</h4>
          <p className="text-sm text-muted-foreground">
            O ranking aparecerá quando os palpites forem validados.
            Mínimo de 3 palpites validados.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {accuracyData.map((user, index) => {
              const rank = index + 1;
              const isCurrentUser = user.user_id === currentUserId;
              const profile = profiles[user.user_id];

              return (
                <div
                  key={user.user_id}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    isCurrentUser 
                      ? 'bg-primary/10 border border-primary/30' 
                      : rank <= 3 
                        ? 'bg-muted/50' 
                        : 'hover:bg-muted/30'
                  }`}
                >
                  <div className="flex items-center justify-center w-8">
                    {getRankIcon(rank)}
                  </div>

                  <Link to={`/user/${user.user_id}`}>
                    <Avatar className="h-10 w-10 hover:ring-2 hover:ring-primary/50 transition-all cursor-pointer">
                      {profile?.avatar_url && <AvatarImage src={profile.avatar_url} />}
                      <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                        {getInitials(user.user_id)}
                      </AvatarFallback>
                    </Avatar>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Link 
                        to={`/user/${user.user_id}`}
                        className="font-semibold truncate hover:text-primary transition-colors"
                      >
                        {getDisplayName(user.user_id)}
                        {isCurrentUser && <span className="text-primary ml-1">(você)</span>}
                      </Link>
                      <FollowButton userId={user.user_id} size="sm" variant="ghost" showText={false} />
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={user.accuracy_rate} 
                        className="h-2 flex-1"
                      />
                      <span className={`text-sm font-bold ${getAccuracyColor(user.accuracy_rate)}`}>
                        {user.accuracy_rate.toFixed(0)}%
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1 text-sm">
                      <TrendUpIcon className="h-3 w-3 text-green-500" />
                      <span className="font-medium text-green-500">{user.correct_predictions}</span>
                      <span className="text-muted-foreground">/</span>
                      <span className="text-muted-foreground">{user.total_predictions}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">acertos</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t text-xs text-muted-foreground text-center">
            Mínimo de 3 palpites validados para aparecer no ranking
          </div>
        </>
      )}
    </Card>
  );
};

export default AccuracyRanking;
