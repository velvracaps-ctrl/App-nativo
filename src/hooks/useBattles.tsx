import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface Battle {
  id: string;
  challenger_id: string;
  opponent_id: string | null;
  match_id: string | null;
  challenger_prediction: string;
  opponent_prediction: string | null;
  stake_amount: number;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  winner_id: string | null;
  created_at: string;
  accepted_at: string | null;
  completed_at: string | null;
}

export interface BattleWithDetails extends Battle {
  challenger_name?: string;
  opponent_name?: string;
  match_info?: {
    home_team: string;
    away_team: string;
    match_date: string;
  };
}

export const useBattles = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user's battles
  const { data: battles = [], isLoading, refetch } = useQuery({
    queryKey: ['battles', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('battles')
        .select('*')
        .or(`challenger_id.eq.${user.id},opponent_id.eq.${user.id}`)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data || []) as Battle[];
    },
    enabled: !!user,
  });

  // Fetch pending challenges (battles waiting for opponents)
  const { data: pendingChallenges = [] } = useQuery({
    queryKey: ['pending-challenges'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('battles')
        .select('*')
        .eq('status', 'pending')
        .is('opponent_id', null)
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (error) throw error;
      return (data || []) as Battle[];
    },
    enabled: !!user,
  });

  // Fetch battle ranking
  const { data: battleRanking = [] } = useQuery({
    queryKey: ['battle-ranking'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('battles')
        .select('winner_id, stake_amount')
        .eq('status', 'completed')
        .not('winner_id', 'is', null);
      
      if (error) throw error;
      
      // Aggregate wins by user
      const winnerStats: Record<string, { wins: number; earnings: number; battles: number }> = {};
      
      (data || []).forEach((battle: { winner_id: string | null; stake_amount: number }) => {
        if (battle.winner_id) {
          if (!winnerStats[battle.winner_id]) {
            winnerStats[battle.winner_id] = { wins: 0, earnings: 0, battles: 0 };
          }
          winnerStats[battle.winner_id].wins += 1;
          winnerStats[battle.winner_id].earnings += battle.stake_amount;
          winnerStats[battle.winner_id].battles += 1;
        }
      });

      // Also count losses
      const { data: allBattles } = await supabase
        .from('battles')
        .select('challenger_id, opponent_id')
        .eq('status', 'completed');

      (allBattles || []).forEach((battle: { challenger_id: string; opponent_id: string | null }) => {
        [battle.challenger_id, battle.opponent_id].forEach(id => {
          if (id && !winnerStats[id]) {
            winnerStats[id] = { wins: 0, earnings: 0, battles: 0 };
          }
          if (id) {
            winnerStats[id].battles = (winnerStats[id].battles || 0) + 1;
          }
        });
      });

      return Object.entries(winnerStats)
        .map(([userId, stats]) => ({
          userId,
          ...stats,
          winRate: stats.battles > 0 ? (stats.wins / stats.battles * 100).toFixed(0) : '0'
        }))
        .sort((a, b) => b.wins - a.wins)
        .slice(0, 10);
    },
    enabled: !!user,
  });

  // Create battle mutation
  const createBattle = useMutation({
    mutationFn: async (battleData: {
      opponent_id?: string;
      match_id?: string;
      challenger_prediction: string;
      stake_amount: number;
    }) => {
      if (!user) throw new Error('Usuário não autenticado');
      
      const { data, error } = await supabase
        .from('battles')
        .insert({
          challenger_id: user.id,
          opponent_id: battleData.opponent_id || null,
          match_id: battleData.match_id || null,
          challenger_prediction: battleData.challenger_prediction,
          stake_amount: battleData.stake_amount,
          status: 'pending'
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['battles'] });
      queryClient.invalidateQueries({ queryKey: ['pending-challenges'] });
      toast({
        title: "Desafio criado!",
        description: "Aguardando oponente aceitar."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar batalha",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Request rematch mutation
  const requestRematch = useMutation({
    mutationFn: async ({ 
      opponentId, 
      originalBattle 
    }: { 
      opponentId: string; 
      originalBattle: Battle;
    }) => {
      if (!user) throw new Error('Usuário não autenticado');
      
      const { data, error } = await supabase
        .from('battles')
        .insert({
          challenger_id: user.id,
          opponent_id: opponentId,
          match_id: originalBattle.match_id,
          challenger_prediction: originalBattle.winner_id === user.id 
            ? originalBattle.challenger_prediction 
            : 'Revanche',
          stake_amount: originalBattle.stake_amount,
          status: 'pending'
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['battles'] });
      queryClient.invalidateQueries({ queryKey: ['pending-challenges'] });
      toast({
        title: "Revanche solicitada!",
        description: "Aguardando oponente aceitar a revanche."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao solicitar revanche",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Accept battle mutation
  const acceptBattle = useMutation({
    mutationFn: async ({ battleId, prediction }: { battleId: string; prediction: string }) => {
      if (!user) throw new Error('Usuário não autenticado');
      
      const { data, error } = await supabase
        .from('battles')
        .update({
          opponent_id: user.id,
          opponent_prediction: prediction,
          status: 'active',
          accepted_at: new Date().toISOString()
        })
        .eq('id', battleId)
        .eq('status', 'pending')
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['battles'] });
      queryClient.invalidateQueries({ queryKey: ['pending-challenges'] });
      toast({
        title: "Batalha aceita!",
        description: "A batalha está ativa agora."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao aceitar batalha",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Cancel battle mutation
  const cancelBattle = useMutation({
    mutationFn: async (battleId: string) => {
      if (!user) throw new Error('Usuário não autenticado');
      
      const { error } = await supabase
        .from('battles')
        .delete()
        .eq('id', battleId)
        .eq('challenger_id', user.id)
        .eq('status', 'pending');
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['battles'] });
      queryClient.invalidateQueries({ queryKey: ['pending-challenges'] });
      toast({
        title: "Batalha cancelada",
        description: "O desafio foi removido."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao cancelar",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Filter battles by status
  const activeBattles = battles.filter(b => b.status === 'active');
  const pendingBattles = battles.filter(b => b.status === 'pending');
  const completedBattles = battles.filter(b => b.status === 'completed');

  return {
    battles,
    activeBattles,
    pendingBattles,
    completedBattles,
    pendingChallenges,
    battleRanking,
    isLoading,
    refetch,
    createBattle,
    acceptBattle,
    cancelBattle,
    requestRematch
  };
};
