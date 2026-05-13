import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useVirtualWallet } from "@/hooks/useVirtualWallet";
import { 
  UsersIcon, 
  TrendUpIcon, 
  TrendDownIcon, 
  AccuracyTargetIcon, 
  TrophyIcon, 
  ChartBarsIcon 
} from "@/components/icons";
import { cn } from "@/lib/utils";

// Local MinusIcon definition
const MinusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M5 12H19" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface CommunityStats {
  avgWinRate: number;
  avgRoi: number;
  avgTotalBets: number;
  totalUsers: number;
}

const PerformanceComparison = () => {
  const { user } = useAuth();
  const { stats } = useVirtualWallet();
  const [communityStats, setCommunityStats] = useState<CommunityStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCommunityStats = async () => {
      try {
        // Fetch all wallets to calculate community averages
        const { data: wallets, error } = await supabase
          .from('virtual_wallets')
          .select('balance, initial_balance');

        if (error) throw error;

        // Fetch bet stats for all users
        const { data: bets, error: betsError } = await supabase
          .from('virtual_bets')
          .select('user_id, status, result, bet_amount, profit_loss');

        if (betsError) throw betsError;

        // Calculate community stats
        const userStats = new Map<string, { total: number; won: number; profit: number; stake: number }>();

        bets?.forEach(bet => {
          const existing = userStats.get(bet.user_id) || { total: 0, won: 0, profit: 0, stake: 0 };
          existing.total++;
          if (bet.result === 'won') existing.won++;
          existing.profit += bet.profit_loss || 0;
          existing.stake += bet.bet_amount || 0;
          userStats.set(bet.user_id, existing);
        });

        // Calculate averages
        const usersWithBets = Array.from(userStats.values()).filter(s => s.total > 0);
        const totalUsers = usersWithBets.length || 1;

        const avgWinRate = usersWithBets.reduce((acc, s) => acc + (s.won / s.total * 100), 0) / totalUsers;
        const avgRoi = usersWithBets.reduce((acc, s) => acc + (s.stake > 0 ? (s.profit / s.stake * 100) : 0), 0) / totalUsers;
        const avgTotalBets = usersWithBets.reduce((acc, s) => acc + s.total, 0) / totalUsers;

        setCommunityStats({
          avgWinRate: avgWinRate || 0,
          avgRoi: avgRoi || 0,
          avgTotalBets: avgTotalBets || 0,
          totalUsers: wallets?.length || 0
        });
      } catch (error) {
        console.error('Error fetching community stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunityStats();
  }, []);

  const getDifference = (userValue: number, communityValue: number) => {
    return userValue - communityValue;
  };

  const getDifferenceIcon = (diff: number) => {
    if (diff > 2) return <TrendUpIcon size={16} className="text-primary" />;
    if (diff < -2) return <TrendDownIcon size={16} className="text-destructive" />;
    return <MinusIcon size={16} className="text-muted-foreground" />;
  };

  const getDifferenceColor = (diff: number) => {
    if (diff > 2) return "text-primary";
    if (diff < -2) return "text-destructive";
    return "text-muted-foreground";
  };

  const getPercentile = (userValue: number, communityValue: number) => {
    if (communityValue === 0) return 50;
    const ratio = userValue / communityValue;
    // Simple percentile estimation
    return Math.min(99, Math.max(1, Math.round(50 + (ratio - 1) * 50)));
  };

  if (loading) {
    return (
      <Card className="p-6 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
        <div className="flex items-center gap-2 mb-4">
          <UsersIcon size={20} className="text-primary" />
          <h3 className="font-bold">Comparativo com a Comunidade</h3>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <div className="flex gap-4">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  const userWinRate = stats?.win_rate || 0;
  const userRoi = stats?.roi || 0;
  const userTotalBets = stats?.total_bets || 0;

  const comparisons = [
    {
      label: "Taxa de Acerto",
      icon: AccuracyTargetIcon,
      userValue: userWinRate,
      communityValue: communityStats?.avgWinRate || 0,
      format: (v: number) => `${v.toFixed(1)}%`,
    },
    {
      label: "ROI",
      icon: TrendUpIcon,
      userValue: userRoi,
      communityValue: communityStats?.avgRoi || 0,
      format: (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`,
    },
    {
      label: "Total de Análises",
      icon: ChartBarsIcon,
      userValue: userTotalBets,
      communityValue: communityStats?.avgTotalBets || 0,
      format: (v: number) => v.toFixed(0),
    },
  ];

  return (
    <Card className="p-6 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <UsersIcon size={20} className="text-primary" />
          <h3 className="font-bold">Comparativo com a Comunidade</h3>
        </div>
        <span className="text-xs text-muted-foreground">
          {communityStats?.totalUsers || 0} usuários ativos
        </span>
      </div>

      <div className="space-y-4">
        {/* Header */}
        <div className="grid grid-cols-4 gap-2 text-xs text-muted-foreground border-b border-border pb-2">
          <span>Métrica</span>
          <span className="text-center">Você</span>
          <span className="text-center">Média</span>
          <span className="text-right">Diferença</span>
        </div>

        {/* Rows */}
        {comparisons.map((comp) => {
          const diff = getDifference(comp.userValue, comp.communityValue);
          const Icon = comp.icon;
          
          return (
            <div 
              key={comp.label} 
              className="grid grid-cols-4 gap-2 items-center py-2 hover:bg-muted/30 rounded-lg px-2 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{comp.label}</span>
              </div>
              
              <div className="text-center">
                <span className="font-bold text-primary">{comp.format(comp.userValue)}</span>
              </div>
              
              <div className="text-center">
                <span className="text-muted-foreground">{comp.format(comp.communityValue)}</span>
              </div>
              
              <div className="flex items-center justify-end gap-1">
                {getDifferenceIcon(diff)}
                <span className={cn("font-medium text-sm", getDifferenceColor(diff))}>
                  {diff >= 0 ? '+' : ''}{comp.format(diff)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Percentile Card */}
      <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
        <div className="flex items-center gap-2 mb-2">
          <TrophyIcon size={20} className="text-primary" />
          <span className="font-bold">Seu Ranking</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Você está no{' '}
          <span className="font-bold text-primary">
            top {100 - getPercentile(userWinRate, communityStats?.avgWinRate || 0)}%
          </span>{' '}
          dos usuários em taxa de acerto
        </p>
      </div>
    </Card>
  );
};

export default PerformanceComparison;