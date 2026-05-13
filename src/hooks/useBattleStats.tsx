import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface BattleRecord {
  id: string;
  challenger_id: string;
  opponent_id: string | null;
  winner_id: string | null;
  stake_amount: number;
  status: string;
  completed_at: string | null;
  created_at: string;
}

interface RivalStats {
  opponentId: string;
  battles: number;
  wins: number;
  losses: number;
}

export interface BattleStats {
  totalBattles: number;
  wins: number;
  losses: number;
  winRate: number;
  currentStreak: number;
  bestStreak: number;
  totalEarnings: number;
  totalLosses: number;
  netProfit: number;
  averageStake: number;
  mostFrequentRival: {
    opponentId: string;
    battles: number;
    wins: number;
    losses: number;
  } | null;
  recentForm: ('W' | 'L')[];
  battlesByMonth: { month: string; wins: number; losses: number }[];
}

export const useBattleStats = (userId?: string) => {
  const { user } = useAuth();
  const targetUserId = userId || user?.id;

  const { data: battles = [], isLoading } = useQuery({
    queryKey: ['battle-stats', targetUserId],
    queryFn: async () => {
      if (!targetUserId) return [];
      
      const { data, error } = await supabase
        .from('battles')
        .select('*')
        .eq('status', 'completed')
        .or(`challenger_id.eq.${targetUserId},opponent_id.eq.${targetUserId}`)
        .order('completed_at', { ascending: false });
      
      if (error) throw error;
      return (data || []) as BattleRecord[];
    },
    enabled: !!targetUserId,
  });

  const stats = useMemo<BattleStats>(() => {
    if (!targetUserId || battles.length === 0) {
      return {
        totalBattles: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        currentStreak: 0,
        bestStreak: 0,
        totalEarnings: 0,
        totalLosses: 0,
        netProfit: 0,
        averageStake: 0,
        mostFrequentRival: null,
        recentForm: [],
        battlesByMonth: []
      };
    }

    let wins = 0;
    let losses = 0;
    let totalEarnings = 0;
    let totalLosses = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    const rivalStats: Record<string, RivalStats> = {};
    const recentForm: ('W' | 'L')[] = [];
    const monthlyStats: Record<string, { wins: number; losses: number }> = {};

    // Sort by completion date for streak calculation
    const sortedBattles = [...battles].sort((a, b) => 
      new Date(b.completed_at || b.created_at).getTime() - 
      new Date(a.completed_at || a.created_at).getTime()
    );

    sortedBattles.forEach((battle, index) => {
      const isWin = battle.winner_id === targetUserId;
      const opponentId = battle.challenger_id === targetUserId 
        ? battle.opponent_id 
        : battle.challenger_id;

      if (isWin) {
        wins++;
        totalEarnings += battle.stake_amount;
        recentForm.push('W');

        // Streak calculation
        if (index === 0 || tempStreak > 0) {
          tempStreak++;
          if (index === 0) currentStreak = tempStreak;
        }
        bestStreak = Math.max(bestStreak, tempStreak);
      } else {
        losses++;
        totalLosses += battle.stake_amount;
        recentForm.push('L');
        
        // Reset streak on loss
        if (tempStreak > 0) {
          bestStreak = Math.max(bestStreak, tempStreak);
          tempStreak = 0;
        }
        if (index === 0) currentStreak = 0;
      }

      // Rival stats
      if (opponentId) {
        if (!rivalStats[opponentId]) {
          rivalStats[opponentId] = { opponentId, battles: 0, wins: 0, losses: 0 };
        }
        rivalStats[opponentId].battles++;
        if (isWin) {
          rivalStats[opponentId].wins++;
        } else {
          rivalStats[opponentId].losses++;
        }
      }

      // Monthly stats
      const date = new Date(battle.completed_at || battle.created_at);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { wins: 0, losses: 0 };
      }
      if (isWin) {
        monthlyStats[monthKey].wins++;
      } else {
        monthlyStats[monthKey].losses++;
      }
    });

    // Find most frequent rival
    const rivals = Object.values(rivalStats);
    const mostFrequentRival = rivals.length > 0 
      ? rivals.sort((a, b) => b.battles - a.battles)[0]
      : null;

    // Convert monthly stats to array
    const battlesByMonth = Object.entries(monthlyStats)
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6); // Last 6 months

    const totalBattles = wins + losses;
    const winRate = totalBattles > 0 ? (wins / totalBattles) * 100 : 0;
    const totalStake = totalEarnings + totalLosses;
    const averageStake = totalBattles > 0 ? totalStake / totalBattles : 0;

    return {
      totalBattles,
      wins,
      losses,
      winRate,
      currentStreak,
      bestStreak,
      totalEarnings,
      totalLosses,
      netProfit: totalEarnings - totalLosses,
      averageStake,
      mostFrequentRival,
      recentForm: recentForm.slice(0, 10), // Last 10 battles
      battlesByMonth
    };
  }, [battles, targetUserId]);

  return {
    stats,
    isLoading,
    battles
  };
};
