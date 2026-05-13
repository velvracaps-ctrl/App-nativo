import { useEffect, useState } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { TrophyIcon, AccuracyTargetIcon, TrendDownIcon, ClockIcon } from "@/components/icons";

interface Activity {
  id: string;
  type: 'win' | 'loss' | 'bet';
  description: string;
  amount: number;
  timestamp: Date;
  match?: string;
}

export const RecentActivity = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchActivities = async () => {
      const { data: bets } = await supabase
        .from('virtual_bets')
        .select(`
          *,
          matches (home_team, away_team)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (bets) {
        const formattedActivities: Activity[] = bets.map(bet => ({
          id: bet.id,
          type: bet.result === 'won' ? 'win' : bet.result === 'lost' ? 'loss' : 'bet',
          description: bet.result === 'won' 
            ? 'Análise correta' 
            : bet.result === 'lost'
            ? 'Análise incorreta'
            : 'Simulação registrada',
          amount: bet.result === 'won' 
            ? Number(bet.profit_loss) 
            : bet.result === 'lost'
            ? -Number(bet.bet_amount)
            : Number(bet.bet_amount),
          timestamp: new Date(bet.created_at),
          match: bet.matches 
            ? `${(bet.matches as any).home_team} vs ${(bet.matches as any).away_team}`
            : undefined
        }));
        setActivities(formattedActivities);
      }
    };

    fetchActivities();
  }, [user]);

  const getIcon = (type: Activity['type']) => {
    switch (type) {
      case 'win': return TrophyIcon;
      case 'loss': return TrendDownIcon;
      case 'bet': return AccuracyTargetIcon;
    }
  };

  const getColor = (type: Activity['type']) => {
    switch (type) {
      case 'win': return 'text-primary';
      case 'loss': return 'text-destructive';
      case 'bet': return 'text-muted-foreground';
    }
  };

  const getBgColor = (type: Activity['type']) => {
    switch (type) {
      case 'win': return 'bg-primary/10';
      case 'loss': return 'bg-destructive/10';
      case 'bet': return 'bg-muted';
    }
  };

  return (
    <Card className="p-6">
      <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
        <ClockIcon className="w-5 h-5 text-primary" />
        Atividade Recente
      </h3>

      <div className="space-y-3">
        {activities.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Nenhuma atividade ainda
          </p>
        ) : (
          activities.map((activity, index) => {
            const Icon = getIcon(activity.type);
            return (
              <div 
                key={activity.id}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className={`p-2 rounded-full ${getBgColor(activity.type)}`}>
                  <Icon className={`w-4 h-4 ${getColor(activity.type)}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{activity.description}</p>
                  {activity.match && (
                    <p className="text-xs text-muted-foreground truncate">
                      {activity.match}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <p className={`font-bold text-sm ${
                    activity.amount > 0 ? 'text-primary' : 'text-destructive'
                  }`}>
                    {activity.amount > 0 ? '+' : ''}R$ {activity.amount.toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatTimeAgo(activity.timestamp)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
};

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return 'agora';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}min`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}