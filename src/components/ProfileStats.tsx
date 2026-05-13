import { useEffect, useState } from "react";
import { StatsGrid } from "./StatsGrid";
import { 
  AccuracyTargetIcon, 
  TrendUpIcon, 
  AwardMedalIcon, 
  PredictionsPulseIcon 
} from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const ProfileStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBets: 0,
    wonBets: 0,
    winRate: 0,
    totalProfit: 0,
    profitTrend: 0
  });

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      const { data: bets } = await supabase
        .from('virtual_bets')
        .select('*')
        .eq('user_id', user.id);

      if (bets) {
        const total = bets.length;
        const won = bets.filter(b => b.result === 'won').length;
        const winRate = total > 0 ? (won / total) * 100 : 0;
        const totalProfit = bets.reduce((sum, b) => sum + (Number(b.profit_loss) || 0), 0);

        // Calcular tendência (últimos 7 dias vs 7 dias anteriores)
        const now = new Date();
        const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const previous7Days = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

        const recentProfit = bets
          .filter(b => new Date(b.created_at) >= last7Days)
          .reduce((sum, b) => sum + (Number(b.profit_loss) || 0), 0);

        const previousProfit = bets
          .filter(b => new Date(b.created_at) >= previous7Days && new Date(b.created_at) < last7Days)
          .reduce((sum, b) => sum + (Number(b.profit_loss) || 0), 0);

        const trend = previousProfit !== 0 
          ? ((recentProfit - previousProfit) / Math.abs(previousProfit)) * 100 
          : 0;

        setStats({
          totalBets: total,
          wonBets: won,
          winRate: Math.round(winRate),
          totalProfit: Math.round(totalProfit),
          profitTrend: Math.round(trend)
        });
      }
    };

    fetchStats();
  }, [user]);

  const statsData = [
    {
      label: "Total de Análises",
      value: stats.totalBets,
      icon: <AccuracyTargetIcon size={16} className="text-muted-foreground" />,
    },
    {
      label: "Taxa de Acerto",
      value: `${stats.winRate}%`,
      icon: <TrendUpIcon size={16} className="text-muted-foreground" />,
      trend: stats.winRate > 50 ? { value: stats.winRate - 50, isPositive: true } : undefined
    },
    {
      label: "Análises Corretas",
      value: stats.wonBets,
      icon: <AwardMedalIcon size={16} className="text-muted-foreground" />,
    },
    {
      label: "Lucro Total",
      value: `R$ ${stats.totalProfit}`,
      icon: <PredictionsPulseIcon size={16} className="text-muted-foreground" />,
      trend: stats.profitTrend !== 0 ? { 
        value: Math.abs(stats.profitTrend), 
        isPositive: stats.profitTrend > 0 
      } : undefined
    }
  ];

  return <StatsGrid stats={statsData} columns={4} />;
};
