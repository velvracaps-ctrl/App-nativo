import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { TrophyIcon } from "@/components/icons";

// Debounce e deduplicação para evitar invalidações em cascata
const DEBOUNCE_MS = 8000; // 8 segundos de debounce (reduz invalidações em cascata)
const pendingInvalidations = new Map<string, NodeJS.Timeout>();
const toastHistory = new Map<string, number>();

const debouncedInvalidate = (
  queryClient: ReturnType<typeof useQueryClient>,
  queryKeys: string[],
  immediate = false
) => {
  const cacheKey = queryKeys.join('|');
  
  // Cancelar invalidação pendente anterior
  if (pendingInvalidations.has(cacheKey)) {
    clearTimeout(pendingInvalidations.get(cacheKey));
  }
  
  if (immediate) {
    queryKeys.forEach(key => {
      queryClient.invalidateQueries({ queryKey: [key] });
    });
    return;
  }
  
  // Agendar nova invalidação com debounce
  const timeout = setTimeout(() => {
    queryKeys.forEach(key => {
      queryClient.invalidateQueries({ queryKey: [key] });
    });
    pendingInvalidations.delete(cacheKey);
  }, DEBOUNCE_MS);
  
  pendingInvalidations.set(cacheKey, timeout);
};

// Toast com deduplicação
const showToastOnce = (
  type: 'success' | 'error' | 'info',
  title: string,
  description: string,
  icon?: React.ReactNode,
  dedupKey?: string
) => {
  const key = dedupKey || `${title}-${description}`;
  const now = Date.now();
  const lastShown = toastHistory.get(key) || 0;
  
  // Evitar toast duplicado dentro de 30 segundos
  if (now - lastShown < 30000) {
    return;
  }
  
  toastHistory.set(key, now);
  
  if (type === 'success') {
    toast.success(title, { description, icon, duration: 5000 });
  } else if (type === 'error') {
    toast.error(title, { description, duration: 4000 });
  }
  
  // Limpar histórico antigo
  if (toastHistory.size > 50) {
    const entries = Array.from(toastHistory.entries());
    entries.sort((a, b) => a[1] - b[1]);
    entries.slice(0, 25).forEach(([k]) => toastHistory.delete(k));
  }
};

export const useRealtimeMatches = () => {
  const queryClient = useQueryClient();
  const channelsRef = useRef<ReturnType<typeof supabase.channel>[]>([]);
  const isSubscribedRef = useRef(false);

  useEffect(() => {
    // Evitar múltiplas subscrições
    if (isSubscribedRef.current) {
      return;
    }
    
    isSubscribedRef.current = true;
    console.log('[REALTIME] Iniciando subscrições (com debounce)...');

    // Canal único para matches - reduz conexões
    const matchChannel = supabase
      .channel('matches-updates-v2')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'matches',
        },
        (payload) => {
          const match = payload.new as any;
          console.log('[REALTIME] Match:', payload.eventType, match?.home_team || 'unknown');
          
          // Invalidação com debounce - não imediata
          debouncedInvalidate(queryClient, [
            'matches',
            'live-matches',
            'live-matches-chat'
          ]);
        }
      )
      .subscribe();

    // NOTA: Canal de `predictions` removido propositalmente.
    // A tabela recebe centenas de INSERTs por segundo durante auto-analyze,
    // o que sobrecarrega o WebSocket e causa "JSON Parse error: Unterminated string"
    // (tela em branco). Predictions são atualizadas via polling (refetchInterval
    // de 2 min em useBatchPredictions), o que é suficiente para a UX.

    // Canal para apostas virtuais
    const betsChannel = supabase
      .channel('bets-updates-v2')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'virtual_bets',
        },
        (payload) => {
          console.log('[REALTIME] Bet update');
          
          debouncedInvalidate(queryClient, [
            'virtual-bets',
            'user-bets',
            'betting-stats'
          ]);
          
          const bet = payload.new as any;
          if (bet.result === 'won') {
            showToastOnce(
              'success',
              '🎉 Aposta ganha!',
              `+${bet.profit_loss?.toFixed(2)} moedas`,
              <TrophyIcon className="h-4 w-4 text-yellow-500" />,
              `bet-${bet.id}`
            );
          } else if (bet.result === 'lost') {
            showToastOnce(
              'error',
              'Aposta perdida',
              bet.market_name || '',
              undefined,
              `bet-${bet.id}`
            );
          }
        }
      )
      .subscribe();

    // Canal para resultados
    const resultsChannel = supabase
      .channel('results-updates-v2')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'prediction_results',
        },
        (payload) => {
          console.log('[REALTIME] Result update');
          
          debouncedInvalidate(queryClient, [
            'prediction-results',
            'accuracy-metrics',
            'market-validation'
          ]);
        }
      )
      .subscribe();

    channelsRef.current = [matchChannel, betsChannel, resultsChannel];

    return () => {
      console.log('[REALTIME] Removendo subscrições...');
      isSubscribedRef.current = false;
      
      // Limpar timeouts pendentes
      pendingInvalidations.forEach(timeout => clearTimeout(timeout));
      pendingInvalidations.clear();
      
      // Remover canais
      channelsRef.current.forEach(channel => {
        supabase.removeChannel(channel);
      });
      channelsRef.current = [];
    };
  }, [queryClient]);
};