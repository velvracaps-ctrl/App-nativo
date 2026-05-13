import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TrophyIcon, TrendUpIcon, CrownIcon, AwardMedalIcon } from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface LeaderboardUser {
  user_id: string;
  email: string;
  total_bets: number;
  won_bets: number;
  win_rate: number;
  total_profit: number;
  rank?: number;
}

export const LeaderboardPanel = () => {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      // Buscar top 10 usuários por win rate e profit
      const { data: betsData } = await supabase
        .from('virtual_bets')
        .select('user_id, result, profit_loss, bet_amount');

      if (betsData) {
        const userStats = betsData.reduce((acc: any, bet) => {
          if (!acc[bet.user_id]) {
            acc[bet.user_id] = {
              user_id: bet.user_id,
              total_bets: 0,
              won_bets: 0,
              total_profit: 0,
            };
          }
          acc[bet.user_id].total_bets++;
          if (bet.result === 'won') acc[bet.user_id].won_bets++;
          acc[bet.user_id].total_profit += bet.profit_loss || 0;
          return acc;
        }, {});

        const rankedUsers = Object.values(userStats)
          .map((stats: any) => ({
            ...stats,
            win_rate: stats.total_bets > 0 ? (stats.won_bets / stats.total_bets) * 100 : 0,
          }))
          .filter((user: any) => user.total_bets >= 5) // Mínimo 5 análises
          .sort((a: any, b: any) => b.total_profit - a.total_profit)
          .slice(0, 10)
          .map((user: any, index: number) => ({ ...user, rank: index + 1 }));

        // Buscar emails dos usuários
        const userIds = rankedUsers.map((u: any) => u.user_id);
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, email')
          .in('id', userIds);

        const enrichedUsers = rankedUsers.map((u: any) => ({
          ...u,
          email: profiles?.find((p) => p.id === u.user_id)?.email || 'Usuário',
        }));

        setLeaders(enrichedUsers);
      }
      setLoading(false);
    };

    fetchLeaderboard();
  }, []);

const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <CrownIcon size={20} className="text-yellow-500" />;
      case 2:
        return <AwardMedalIcon size={20} className="text-gray-400" />;
      case 3:
        return <AwardMedalIcon size={20} className="text-orange-600" />;
      default:
        return <TrophyIcon size={16} className="text-muted-foreground" />;
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-muted rounded" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-6">
        <TrophyIcon size={24} className="text-primary" />
        <h3 className="text-xl font-bold">Top Analistas</h3>
      </div>

      <div className="space-y-3">
        {leaders.map((leader) => (
          <div
            key={leader.user_id}
            className={cn(
              "flex items-center gap-4 p-4 rounded-lg border transition-all hover:border-primary/50",
              user?.id === leader.user_id && "bg-primary/5 border-primary/50"
            )}
          >
            <div className="flex-shrink-0 w-8 text-center">
              {getRankIcon(leader.rank!)}
            </div>

            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                {leader.email.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">
                {leader.email.split('@')[0]}
                {user?.id === leader.user_id && (
                  <Badge variant="secondary" className="ml-2">Você</Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                {leader.total_bets} análises • {leader.win_rate.toFixed(1)}% acerto
              </div>
            </div>

            <div className="text-right">
              <div className={cn(
                "font-bold",
                leader.total_profit >= 0 ? "text-primary" : "text-destructive"
              )}>
                {leader.total_profit >= 0 ? '+' : ''}R$ {leader.total_profit.toFixed(2)}
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendUpIcon size={12} />
                ROI
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
