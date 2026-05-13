import { useEffect, useState } from "react";
import { Card } from "./ui/card";
import { Avatar } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { TrendUpIcon, TrophyIcon, TargetIcon } from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface Activity {
  id: string;
  type: 'bet' | 'win' | 'streak';
  user: string;
  description: string;
  timestamp: Date;
  amount?: number;
}

export const ActivityFeed = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const fetchRecentActivity = async () => {
      // Buscar simulações recentes de todos os usuários
      const { data: bets } = await supabase
        .from('virtual_bets')
        .select(`
          id,
          created_at,
          bet_amount,
          result,
          profit_loss,
          profiles!inner(full_name)
        `)
        .eq('status', 'settled')
        .order('created_at', { ascending: false })
        .limit(10);

      if (bets) {
        const formattedActivities: Activity[] = bets.map(bet => ({
          id: bet.id,
          type: bet.result === 'won' ? 'win' : 'bet',
          user: (bet.profiles as any)?.full_name || 'Usuário',
          description: bet.result === 'won' 
            ? `ganhou R$ ${bet.profit_loss?.toFixed(2)}`
            : `apostou R$ ${bet.bet_amount.toFixed(2)}`,
          timestamp: new Date(bet.created_at),
          amount: bet.result === 'won' ? Number(bet.profit_loss) : Number(bet.bet_amount),
        }));
        
        setActivities(formattedActivities);
      }
    };

    fetchRecentActivity();

    // Atualizar em tempo real
    const channel = supabase
      .channel('activity-feed')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'virtual_bets',
        },
        () => fetchRecentActivity()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  if (activities.length === 0) return null;

const getIcon = (type: Activity['type']) => {
    switch (type) {
      case 'win': return TrophyIcon;
      case 'bet': return TargetIcon;
      case 'streak': return TrendUpIcon;
    }
  };

  const getColor = (type: Activity['type']) => {
    switch (type) {
      case 'win': return 'text-primary';
      case 'bet': return 'text-accent';
      case 'streak': return 'text-secondary';
    }
  };

  return (
    <Card className="p-4 glass-effect">
      <div className="flex items-center gap-2 mb-4">
        <TrendUpIcon size={20} className="text-primary" />
        <h3 className="font-semibold">Atividade Recente</h3>
        <Badge variant="secondary" className="ml-auto">Ao Vivo</Badge>
      </div>
      
      <div className="space-y-3 max-h-[300px] overflow-y-auto">
        {activities.slice(0, 5).map((activity, index) => {
          const Icon = getIcon(activity.type);
          return (
            <div 
              key={activity.id} 
              className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors animate-slide-in-left"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`p-2 rounded-full bg-muted ${getColor(activity.type)}`}>
                <Icon size={16} />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium">{activity.user}</span>{' '}
                  <span className="text-muted-foreground">{activity.description}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatTimeAgo(activity.timestamp)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return 'agora';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}min atrás`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h atrás`;
  return `${Math.floor(seconds / 86400)}d atrás`;
}
