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
  challenger_prediction: string;
  opponent_prediction: string | null;
}

export interface HeadToHeadStats {
  totalMatches: number;
  player1Wins: number;
  player2Wins: number;
  player1WinRate: number;
  player2WinRate: number;
  player1Earnings: number;
  player2Earnings: number;
  player1CurrentStreak: number;
  player2CurrentStreak: number;
  lastFiveResults: ('P1' | 'P2')[];
  recentBattles: BattleRecord[];
  biggestStake: number;
}

export const useHeadToHead = (player1Id?: string, player2Id?: string) => {
  const { user } = useAuth();
  const p1 = player1Id || user?.id;

  const { data: battles = [], isLoading } = useQuery({
    queryKey: ['head-to-head', p1, player2Id],
    queryFn: async () => {
      if (!p1 || !player2Id) return [];
      
      const { data, error } = await supabase
        .from('battles')
        .select('*')
        .eq('status', 'completed')
        .or(`and(challenger_id.eq.${p1},opponent_id.eq.${player2Id}),and(challenger_id.eq.${player2Id},opponent_id.eq.${p1})`)
        .order('completed_at', { ascending: false });
      
      if (error) throw error;
      return (data || []) as BattleRecord[];
    },
    enabled: !!p1 && !!player2Id,
  });

  const stats = useMemo<HeadToHeadStats>(() => {
    if (!p1 || !player2Id || battles.length === 0) {
      return {
        totalMatches: 0,
        player1Wins: 0,
        player2Wins: 0,
        player1WinRate: 0,
        player2WinRate: 0,
        player1Earnings: 0,
        player2Earnings: 0,
        player1CurrentStreak: 0,
        player2CurrentStreak: 0,
        lastFiveResults: [],
        recentBattles: [],
        biggestStake: 0
      };
    }

    let player1Wins = 0;
    let player2Wins = 0;
    let player1Earnings = 0;
    let player2Earnings = 0;
    let player1CurrentStreak = 0;
    let player2CurrentStreak = 0;
    let streakBroken = false;
    const lastFiveResults: ('P1' | 'P2')[] = [];
    let biggestStake = 0;

    battles.forEach((battle, index) => {
      const isPlayer1Win = battle.winner_id === p1;
      biggestStake = Math.max(biggestStake, battle.stake_amount);

      if (isPlayer1Win) {
        player1Wins++;
        player1Earnings += battle.stake_amount;
        if (index < 5) lastFiveResults.push('P1');
        
        if (!streakBroken && player2CurrentStreak === 0) {
          player1CurrentStreak++;
        } else {
          streakBroken = true;
        }
      } else {
        player2Wins++;
        player2Earnings += battle.stake_amount;
        if (index < 5) lastFiveResults.push('P2');
        
        if (!streakBroken && player1CurrentStreak === 0) {
          player2CurrentStreak++;
        } else {
          streakBroken = true;
        }
      }
    });

    const totalMatches = player1Wins + player2Wins;

    return {
      totalMatches,
      player1Wins,
      player2Wins,
      player1WinRate: totalMatches > 0 ? (player1Wins / totalMatches) * 100 : 0,
      player2WinRate: totalMatches > 0 ? (player2Wins / totalMatches) * 100 : 0,
      player1Earnings,
      player2Earnings,
      player1CurrentStreak,
      player2CurrentStreak,
      lastFiveResults,
      recentBattles: battles.slice(0, 5),
      biggestStake
    };
  }, [battles, p1, player2Id]);

  return {
    stats,
    isLoading,
    battles
  };
};
