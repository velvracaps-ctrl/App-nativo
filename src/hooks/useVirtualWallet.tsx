import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface VirtualWallet {
  id: string;
  balance: number;
  initial_balance: number;
  created_at: string;
}

interface VirtualBet {
  id: string;
  match_id: string;
  market_name: string;
  market_type: string;
  bet_amount: number;
  odds: number;
  potential_return: number;
  status: 'pending' | 'won' | 'lost' | 'void';
  result: string | null;
  profit_loss: number;
  created_at: string;
  settled_at: string | null;
}

interface BetStats {
  total_bets: number;
  won_bets: number;
  lost_bets: number;
  pending_bets: number;
  total_profit: number;
  win_rate: number;
  roi: number;
}

export const useVirtualWallet = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<VirtualWallet | null>(null);
  const [bets, setBets] = useState<VirtualBet[]>([]);
  const [stats, setStats] = useState<BetStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWallet = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('virtual_wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        // Se não existe, criar carteira
        if (error.code === 'PGRST116') {
          const { data: newWallet, error: createError } = await supabase
            .from('virtual_wallets')
            .insert({
              user_id: user.id,
              balance: 1000,
              initial_balance: 1000
            })
            .select()
            .single();

          if (!createError && newWallet) {
            setWallet(newWallet);
          }
        }
      } else if (data) {
        setWallet(data);
      }
    } catch (error) {
      console.error('Error fetching wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBets = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('virtual_bets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setBets(data as VirtualBet[]);
      calculateStats(data as VirtualBet[]);
    }
  };

  const calculateStats = (betData: VirtualBet[]) => {
    const total_bets = betData.length;
    const won_bets = betData.filter(b => b.status === 'won').length;
    const lost_bets = betData.filter(b => b.status === 'lost').length;
    const pending_bets = betData.filter(b => b.status === 'pending').length;
    const total_profit = betData.reduce((sum, b) => sum + (b.profit_loss || 0), 0);
    const win_rate = total_bets > 0 ? (won_bets / (won_bets + lost_bets)) * 100 : 0;
    const invested = betData
      .filter(b => b.status !== 'pending')
      .reduce((sum, b) => sum + parseFloat(b.bet_amount.toString()), 0);
    const roi = invested > 0 ? (total_profit / invested) * 100 : 0;

    setStats({
      total_bets,
      won_bets,
      lost_bets,
      pending_bets,
      total_profit,
      win_rate,
      roi
    });
  };

  const placeBet = async (
    matchId: string,
    predictionId: string | null,
    marketName: string,
    marketType: string,
    betAmount: number,
    odds: number
  ) => {
    if (!user || !wallet) {
      throw new Error('Usuário não autenticado ou carteira não encontrada');
    }

    if (betAmount > wallet.balance) {
      throw new Error('Saldo insuficiente');
    }

    if (betAmount <= 0) {
      throw new Error('Valor da aposta inválido');
    }

    const potential_return = betAmount * odds;

    // Criar aposta
    const { data: newBet, error: betError } = await supabase
      .from('virtual_bets')
      .insert({
        user_id: user.id,
        match_id: matchId,
        prediction_id: predictionId,
        market_name: marketName,
        market_type: marketType,
        bet_amount: betAmount,
        odds: odds,
        potential_return: potential_return,
        status: 'pending'
      })
      .select()
      .single();

    if (betError) throw betError;

    // Atualizar saldo
    const { error: walletError } = await supabase
      .from('virtual_wallets')
      .update({ balance: wallet.balance - betAmount })
      .eq('user_id', user.id);

    if (walletError) throw walletError;

    // Atualizar estado local
    await fetchWallet();
    await fetchBets();

    return newBet;
  };

  const resetWallet = async () => {
    if (!user || !wallet) return;

    const { error } = await supabase
      .from('virtual_wallets')
      .update({
        balance: wallet.initial_balance,
      })
      .eq('user_id', user.id);

    if (!error) {
      await fetchWallet();
    }
  };

  useEffect(() => {
    fetchWallet();
  }, [user]);

  useEffect(() => {
    if (wallet) {
      fetchBets();
    }
  }, [wallet]);

  return {
    wallet,
    bets,
    stats,
    loading,
    placeBet,
    resetWallet,
    refreshData: () => {
      fetchWallet();
      fetchBets();
    }
  };
};
