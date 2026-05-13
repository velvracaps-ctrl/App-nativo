import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrophyIcon, UsersIcon } from "@/components/icons";
import { useAuth } from "@/hooks/useAuth";
import { useUserRank } from "@/hooks/useUserRank";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const ProfileRanking = () => {
  const { user } = useAuth();
  const { data: weeklyRank, isLoading: loadingWeekly } = useUserRank(user?.id);

  const { data: globalRank, isLoading: loadingGlobal } = useQuery({
    queryKey: ['global-rank', user?.id],
    queryFn: async () => {
      if (!user) return null;

      const { data: wallets, error } = await supabase
        .from('virtual_wallets')
        .select('user_id, balance')
        .order('balance', { ascending: false });

      if (error || !wallets) return null;

      const userIndex = wallets.findIndex(w => w.user_id === user.id);
      if (userIndex === -1) return null;

      return {
        rank: userIndex + 1,
        total: wallets.length,
        balance: wallets[userIndex].balance,
        percentile: Math.round(((wallets.length - userIndex) / wallets.length) * 100)
      };
    },
    enabled: !!user,
    staleTime: 60000,
  });

  const getRankColor = (rank: number) => {
    if (rank === 1) return "text-yellow-500 bg-yellow-500/10 border-yellow-500/30";
    if (rank === 2) return "text-gray-400 bg-gray-400/10 border-gray-400/30";
    if (rank === 3) return "text-amber-600 bg-amber-600/10 border-amber-600/30";
    if (rank <= 10) return "text-primary bg-primary/10 border-primary/30";
    return "text-muted-foreground bg-muted border-border";
  };

  if (loadingWeekly || loadingGlobal) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrophyIcon size={20} className="text-primary" />
          <h3 className="font-semibold">Ranking</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <TrophyIcon size={20} className="text-primary" />
        <h3 className="font-semibold">Ranking</h3>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Global Ranking */}
        <div className={cn(
          "p-4 rounded-lg border-2 text-center transition-all",
          globalRank ? getRankColor(globalRank.rank) : "bg-muted border-border"
        )}>
          {globalRank ? (
            <>
              <div className="flex items-center justify-center gap-2 mb-2">
                <TrophyIcon size={20} />
                <span className="text-3xl font-bold">#{globalRank.rank}</span>
              </div>
              <p className="text-xs opacity-80 mb-1">Ranking Global</p>
              <div className="flex items-center justify-center gap-1 text-xs">
                <UsersIcon size={12} />
                <span>de {globalRank.total} jogadores</span>
              </div>
              {globalRank.percentile >= 90 && (
                <Badge className="mt-2 text-xs" variant="secondary">
                  Top {100 - globalRank.percentile + 1}%
                </Badge>
              )}
            </>
          ) : (
            <div className="text-muted-foreground">
              <p className="text-sm">Ranking Global</p>
              <p className="text-xs mt-1">Faça análises para aparecer</p>
            </div>
          )}
        </div>

        {/* Weekly Ranking */}
        <div className={cn(
          "p-4 rounded-lg border-2 text-center transition-all",
          weeklyRank ? getRankColor(weeklyRank.rank) : "bg-muted border-border"
        )}>
          {weeklyRank ? (
            <>
              <div className="flex items-center justify-center gap-2 mb-2">
                <TrophyIcon size={20} />
                <span className="text-3xl font-bold">#{weeklyRank.rank}</span>
              </div>
              <p className="text-xs opacity-80 mb-1">Ranking Semanal</p>
              <div className="flex items-center justify-center gap-1 text-xs">
                <span>{weeklyRank.accuracy.toFixed(0)}% precisão</span>
              </div>
              <Badge className="mt-2 text-xs" variant="outline">
                {weeklyRank.predictions} previsões
              </Badge>
            </>
          ) : (
            <div className="text-muted-foreground">
              <p className="text-sm">Ranking Semanal</p>
              <p className="text-xs mt-1">Mínimo 3 previsões</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
