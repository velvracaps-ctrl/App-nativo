import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  TrendUpIcon, 
  TrendDownIcon,
  TrophyIcon,
  TargetIcon,
  MessageIcon,
  AwardMedalIcon
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { getBadgeImage } from "@/utils/badgeImages";

// Local icons
const ActivityIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SwordsIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14.5 17.5L3 6V3H6L17.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13 19L19 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 16L22 22" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9.5 17.5L21 6V3H18L6.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M11 19L5 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 16L2 22" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface TimelineEvent {
  id: string;
  type: 'bet_won' | 'bet_lost' | 'badge_earned' | 'battle_won' | 'battle_lost' | 'post_created';
  title: string;
  description: string;
  timestamp: string;
  metadata?: any;
}

export const ProfileTimeline = () => {
  const { user } = useAuth();

  const { data: events, isLoading } = useQuery({
    queryKey: ['profile-timeline', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const allEvents: TimelineEvent[] = [];

      const { data: bets } = await supabase
        .from('virtual_bets')
        .select('id, market_name, result, profit_loss, created_at, settled_at')
        .eq('user_id', user.id)
        .in('status', ['settled'])
        .order('settled_at', { ascending: false })
        .limit(10);

      if (bets) {
        bets.forEach(bet => {
          const isWin = bet.result === 'won';
          allEvents.push({
            id: `bet-${bet.id}`,
            type: isWin ? 'bet_won' : 'bet_lost',
            title: isWin ? 'Análise Correta!' : 'Análise Incorreta',
            description: `${bet.market_name} - ${isWin ? '+' : ''}${Number(bet.profit_loss || 0).toFixed(0)} moedas`,
            timestamp: bet.settled_at || bet.created_at,
            metadata: { profit: bet.profit_loss }
          });
        });
      }

      const { data: badges } = await supabase
        .from('user_badges')
        .select('id, earned_at, badges(name, icon, description)')
        .eq('user_id', user.id)
        .order('earned_at', { ascending: false })
        .limit(5);

      if (badges) {
        badges.forEach(ub => {
          const badge = ub.badges as any;
          if (badge) {
            allEvents.push({
              id: `badge-${ub.id}`,
              type: 'badge_earned',
              title: 'Nova Conquista!',
              description: `${badge.name} - ${badge.description}`,
              timestamp: ub.earned_at,
              metadata: { icon: badge.icon, name: badge.name }
            });
          }
        });
      }

      const { data: battles } = await supabase
        .from('battles')
        .select('id, status, winner_id, stake_amount, completed_at')
        .or(`challenger_id.eq.${user.id},opponent_id.eq.${user.id}`)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })
        .limit(5);

      if (battles) {
        battles.forEach(battle => {
          const isWinner = battle.winner_id === user.id;
          allEvents.push({
            id: `battle-${battle.id}`,
            type: isWinner ? 'battle_won' : 'battle_lost',
            title: isWinner ? 'Batalha Vencida!' : 'Batalha Perdida',
            description: `${isWinner ? '+' : '-'}${battle.stake_amount} moedas`,
            timestamp: battle.completed_at || '',
            metadata: { stake: battle.stake_amount }
          });
        });
      }

      const { data: posts } = await supabase
        .from('community_posts')
        .select('id, prediction, validation_status, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (posts) {
        posts.forEach(post => {
          allEvents.push({
            id: `post-${post.id}`,
            type: 'post_created',
            title: 'Previsão Compartilhada',
            description: post.prediction.substring(0, 50) + (post.prediction.length > 50 ? '...' : ''),
            timestamp: post.created_at,
            metadata: { status: post.validation_status }
          });
        });
      }

      return allEvents.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ).slice(0, 15);
    },
    enabled: !!user,
    staleTime: 30000,
  });

  const getEventIcon = (event: TimelineEvent) => {
    switch (event.type) {
      case 'bet_won':
        return <TrendUpIcon size={16} className="text-green-500" />;
      case 'bet_lost':
        return <TrendDownIcon size={16} className="text-red-500" />;
      case 'badge_earned':
        const badgeImage = event.metadata?.name ? getBadgeImage(event.metadata.name) : null;
        if (badgeImage) {
          return <img src={badgeImage} alt="" className="w-5 h-5 object-contain" />;
        }
        return <AwardMedalIcon size={16} className="text-yellow-500" />;
      case 'battle_won':
        return <TrophyIcon size={16} className="text-yellow-500" />;
      case 'battle_lost':
        return <SwordsIcon size={16} className="text-red-500" />;
      case 'post_created':
        return <MessageIcon size={16} className="text-primary" />;
      default:
        return <TargetIcon size={16} className="text-muted-foreground" />;
    }
  };

  const getEventColor = (type: TimelineEvent['type']) => {
    switch (type) {
      case 'bet_won':
      case 'battle_won':
        return "border-green-500/30 bg-green-500/5";
      case 'bet_lost':
      case 'battle_lost':
        return "border-red-500/30 bg-red-500/5";
      case 'badge_earned':
        return "border-yellow-500/30 bg-yellow-500/5";
      default:
        return "border-border bg-muted/30";
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <ActivityIcon size={20} className="text-primary" />
          <h3 className="font-semibold">Atividade Recente</h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <ActivityIcon size={20} className="text-primary" />
        <h3 className="font-semibold">Atividade Recente</h3>
        {events && events.length > 0 && (
          <Badge variant="secondary" className="ml-auto">
            {events.length} eventos
          </Badge>
        )}
      </div>

      {events && events.length > 0 ? (
        <ScrollArea className="h-[400px] pr-4">
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
            
            <div className="space-y-4">
              {events.map((event, index) => (
                <div key={event.id} className="relative pl-10">
                  <div className={cn(
                    "absolute left-2 top-3 w-5 h-5 rounded-full flex items-center justify-center border-2 bg-background",
                    getEventColor(event.type)
                  )}>
                    {getEventIcon(event)}
                  </div>
                  
                  <div className={cn(
                    "p-3 rounded-lg border transition-colors",
                    getEventColor(event.type)
                  )}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-sm">{event.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {event.description}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(event.timestamp), { 
                          addSuffix: true, 
                          locale: ptBR 
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <ActivityIcon size={32} className="mx-auto mb-2 opacity-50" />
          <p>Nenhuma atividade recente</p>
          <p className="text-xs mt-1">Comece a fazer análises para ver seu histórico</p>
        </div>
      )}
    </Card>
  );
};
