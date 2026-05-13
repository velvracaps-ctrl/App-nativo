import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useRef } from 'react';
import { getMatchDateRange } from '@/hooks/matches/dateRanges';

export interface Match {
  id: string;
  home_team: string;
  away_team: string;
  home_team_logo: string | null;
  away_team_logo: string | null;
  league: string;
  league_logo?: string | null;
  match_date: string;
  status: 'live' | 'upcoming' | 'finished';
  venue: string | null;
  home_score: number;
  away_score: number;
  elapsed?: number | null;
  period?: string | null;
  goals_home?: any[];
  goals_away?: any[];
  cards_home?: any[];
  cards_away?: any[];
  corners_home?: number;
  corners_away?: number;
  shots_home?: number;
  shots_away?: number;
  shots_on_target_home?: number;
  shots_on_target_away?: number;
  possession_home?: number;
  possession_away?: number;
  fouls_home?: number;
  fouls_away?: number;
  offsides_home?: number;
  offsides_away?: number;
  yellow_cards_home?: number;
  yellow_cards_away?: number;
  red_cards_home?: number;
  red_cards_away?: number;
}

export interface Prediction {
  id: string;
  match_id: string;
  market_type: string;
  market_name: string;
  probability: number;
  odds: number | null;
  confidence_level: 'Alta' | 'Média' | 'Baixa';
  justification: string;
  is_premium: boolean;
  /** Decisão final do Painel Multi-IA (entrar | aguardar_ao_vivo | evitar | etc.) */
  decision?: string | null;
  /** Categoria de inteligência: exploratory | recommended | premium | elite_value */
  category?: string | null;
  /** Score de performance 0-100 (EV + qualidade - risco) */
  performance_score?: number | null;
  quality_score?: number | null;
  expected_value?: number | null;
  is_filtered_out?: boolean | null;
}

// Rate limiting mais leve para carregamento inicial rápido
const lastFetchTime = new Map<string, number>();
const MIN_FETCH_INTERVAL = 3000; // 3 segundos mínimo (era 5s)

export const useMatches = (status?: 'live' | 'upcoming' | 'finished') => {
  const queryClient = useQueryClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const statusKey = status || 'all';

  // Configurações otimizadas - cobertura ampla para todos os mercados
  const config = {
    live: { staleTime: 3000, refetchInterval: 8000, limit: 150 },
    upcoming: { staleTime: 15000, refetchInterval: 30000, limit: 300 },
    finished: { staleTime: 60000, refetchInterval: 90000, limit: 200 },
    all: { staleTime: 15000, refetchInterval: 30000, limit: 400 }
  }[statusKey];

  // Realtime apenas para live - um único canal
  useEffect(() => {
    if (status !== 'live') return;
    if (channelRef.current) return; // Evitar duplicação

    const channel = supabase
      .channel('live-matches-single')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'matches',
          filter: 'status=eq.live'
        },
        () => {
          // Debounce de 2s para agrupar mudanças
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ['matches', 'live'] });
          }, 2000);
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current).catch(() => {});
        channelRef.current = null;
      }
    };
  }, [status, queryClient]);

  return useQuery({
    queryKey: ['matches', statusKey],
    queryFn: async () => {
      // Rate limiting local
      const now = Date.now();
      const lastFetch = lastFetchTime.get(statusKey) || 0;
      
      if (now - lastFetch < MIN_FETCH_INTERVAL) {
        console.log(`[MATCHES] Rate limited ${statusKey}`);
        const cached = queryClient.getQueryData<Match[]>(['matches', statusKey]);
        if (cached) return cached;
      }
      
      lastFetchTime.set(statusKey, now);
      console.log(`[MATCHES] Fetching ${statusKey}...`);
      
      let query = supabase
        .from('matches')
        .select('*')
        .order('match_date', { ascending: status !== 'finished' })
        .limit(config.limit);

      // Evitar exibir jogos antigos (principal causa de “API não manda jogos novos” na UI)
      const { from, to } = getMatchDateRange(statusKey as any);
      if (from) query = query.gte('match_date', from);
      if (to) query = query.lte('match_date', to);

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        console.error('[MATCHES] Erro:', error.message);
        throw error;
      }
      
      console.log(`[MATCHES] ${statusKey}: ${data?.length || 0} jogos`);
      return data as Match[];
    },
    staleTime: config.staleTime,
    gcTime: 5 * 60 * 1000,
    refetchInterval: config.refetchInterval,
    refetchOnWindowFocus: false,
    refetchOnMount: true, // HABILITADO para carregamento inicial fresco
    refetchOnReconnect: false,
    retry: 1,
    retryDelay: 3000,
  });
};

// Hook otimizado para buscar predictions em lotes - COM DEDUPLICAÇÃO
const pendingBatchRequests = new Map<string, Promise<Prediction[]>>();

export const useBatchPredictions = (matchIds: string[]) => {
  return useQuery({
    queryKey: ['predictions-batch', matchIds.slice(0, 30).join(',')],
    queryFn: async () => {
      if (!matchIds.length) return [];
      
      const limitedIds = matchIds.slice(0, 50);
      const cacheKey = limitedIds.sort().join(',');
      
      // Deduplicação de requisições
      if (pendingBatchRequests.has(cacheKey)) {
        return pendingBatchRequests.get(cacheKey)!;
      }
      
      const fetchPromise = (async () => {
        const { data, error } = await supabase
          .from('predictions')
          .select('*')
          .in('match_id', limitedIds)
          .or('is_filtered_out.is.null,is_filtered_out.eq.false')
          .order('performance_score', { ascending: false, nullsFirst: false })
          .order('probability', { ascending: false });
        
        if (error) throw error;
        return (data || []) as Prediction[];
      })();
      
      pendingBatchRequests.set(cacheKey, fetchPromise);
      
      try {
        return await fetchPromise;
      } finally {
        pendingBatchRequests.delete(cacheKey);
      }
    },
    enabled: matchIds.length > 0,
    staleTime: 60000, // 1 minuto
    gcTime: 5 * 60 * 1000,
    refetchInterval: 120000, // 2 minutos
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
};

export const useMatchPredictions = (matchId: string) => {
  const queryClient = useQueryClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!matchId) return;
    if (channelRef.current) return;

    const channel = supabase
      .channel(`predictions-${matchId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'predictions',
          filter: `match_id=eq.${matchId}`,
        },
        () => {
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ['predictions', matchId] });
          }, 1000);
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        channelRef.current.unsubscribe();
        channelRef.current = null;
      }
    };
  }, [matchId, queryClient]);

  return useQuery({
    queryKey: ['predictions', matchId],
    queryFn: async () => {
      if (!matchId) return [];
      
      const { data, error } = await supabase
        .from('predictions')
        .select('*')
        .eq('match_id', matchId)
        .or('is_filtered_out.is.null,is_filtered_out.eq.false')
        .order('performance_score', { ascending: false, nullsFirst: false })
        .order('probability', { ascending: false });

      if (error) throw error;
      return data as Prediction[];
    },
    enabled: !!matchId,
    staleTime: 60000,
    gcTime: 5 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
};

export const generatePredictions = async (matchId: string, matchData: any) => {
  const { data, error } = await supabase.functions.invoke('generate-predictions', {
    body: { matchId, matchData }
  });

  if (error) throw error;
  return data;
};
