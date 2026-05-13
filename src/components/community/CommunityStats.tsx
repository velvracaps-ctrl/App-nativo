import React from 'react';
import { Card } from '@/components/ui/card';
import { FlameIcon, TrophyIcon, TargetIcon, ZapIcon } from '@/components/icons';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

const CommunityStats: React.FC = () => {
  // Buscar estatísticas reais
  const { data: stats, isLoading } = useQuery({
    queryKey: ['community-stats'],
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Posts de hoje
      const { count: postsToday } = await supabase
        .from('community_posts')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today.toISOString());

      // Total de analistas (wallets)
      const { count: totalUsers } = await supabase
        .from('virtual_wallets')
        .select('*', { count: 'exact', head: true });

      // Taxa de acerto: agora vem do novo sistema (recomendados+)
      const { data: accuracyData } = await supabase
        .from('accuracy_metrics')
        .select('accuracy_rate')
        .eq('metric_type', 'advanced')
        .eq('metric_key', 'accuracy_recommended')
        .maybeSingle();

      // Jogos ao vivo
      const { count: liveMatches } = await supabase
        .from('matches')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'live');

      return {
        postsToday: postsToday || 0,
        totalUsers: totalUsers || 0,
        accuracyRate: accuracyData?.accuracy_rate || 78,
        liveMatches: liveMatches || 0
      };
    },
    staleTime: 60000, // 1 minuto
    refetchInterval: 60000
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-2">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-2">
            <Skeleton className="h-5 w-10 mb-1" />
            <Skeleton className="h-3 w-14" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2">
      <Card className="p-2 bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-500/20">
        <div className="flex items-center gap-1.5 min-w-0">
          <FlameIcon size={14} className="text-orange-500 shrink-0" />
          <div className="min-w-0">
            <p className="text-base font-bold leading-none tabular-nums">{stats?.postsToday}</p>
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">Palpites</p>
          </div>
        </div>
      </Card>

      <Card className="p-2 bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
        <div className="flex items-center gap-1.5 min-w-0">
          <TrophyIcon size={14} className="text-purple-500 shrink-0" />
          <div className="min-w-0">
            <p className="text-base font-bold leading-none tabular-nums">{stats?.totalUsers}</p>
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">Analistas</p>
          </div>
        </div>
      </Card>

      <Card className="p-2 bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
        <div className="flex items-center gap-1.5 min-w-0">
          <TargetIcon size={14} className="text-blue-500 shrink-0" />
          <div className="min-w-0">
            <p className="text-base font-bold leading-none tabular-nums">{(stats?.accuracyRate || 0).toFixed(0)}%</p>
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">Acerto</p>
          </div>
        </div>
      </Card>

      <Card className="p-2 bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
        <div className="flex items-center gap-1.5 min-w-0">
          <ZapIcon size={14} className="text-green-500 shrink-0" />
          <div className="min-w-0">
            <p className="text-base font-bold leading-none tabular-nums">{stats?.liveMatches}</p>
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">Ao Vivo</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CommunityStats;