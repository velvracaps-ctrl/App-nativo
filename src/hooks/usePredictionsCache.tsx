import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Prediction } from './useMatches';
import { useRef } from 'react';

const BATCH_SIZE = 50;
const CACHE_DURATION = 30 * 1000; // 30 segundos (mais fresco)

// Cache global para evitar requisições duplicadas
const requestCache = new Map<string, { data: Record<string, Prediction[]>; timestamp: number }>();
const pendingRequests = new Map<string, Promise<Record<string, Prediction[]>>>();

const cleanOldCache = () => {
  const now = Date.now();
  for (const [key, value] of requestCache.entries()) {
    if (now - value.timestamp > CACHE_DURATION * 2) {
      requestCache.delete(key);
    }
  }
};

export const usePredictionsCache = (matchIds: string[]) => {
  const lastFetchRef = useRef<number>(0);
  
  return useQuery({
    queryKey: ['predictions-batch', matchIds.length > 0 ? matchIds.slice(0, 100).sort().join(',').slice(0, 100) : 'empty'],
    queryFn: async () => {
      if (matchIds.length === 0) return {};

      // Limitar a 100 IDs por vez
      const limitedIds = matchIds.slice(0, 100);
      const cacheKey = limitedIds.sort().join(',');
      
      // Verificar cache local primeiro
      const cached = requestCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        console.log('[PREDICTIONS] Usando cache local');
        return cached.data;
      }
      
      // Verificar se já há uma requisição pendente para estes IDs
      if (pendingRequests.has(cacheKey)) {
        console.log('[PREDICTIONS] Aguardando requisição pendente');
        return pendingRequests.get(cacheKey)!;
      }
      
      // Rate limit mais leve - mínimo 1 segundo entre requisições
      const now = Date.now();
      if (now - lastFetchRef.current < 1000) {
        console.log('[PREDICTIONS] Rate limited, usando cache');
        return cached?.data || {};
      }
      lastFetchRef.current = now;

      const fetchPromise = (async () => {
        const predictions: Record<string, Prediction[]> = {};
        
        // Dividir em lotes menores
        const batches: string[][] = [];
        for (let i = 0; i < limitedIds.length; i += BATCH_SIZE) {
          batches.push(limitedIds.slice(i, i + BATCH_SIZE));
        }

        // Processar lotes sequencialmente para evitar sobrecarga
        for (const batch of batches) {
          try {
            const { data, error } = await supabase
              .from('predictions')
              .select('*')
              .in('match_id', batch)
              .or('is_filtered_out.is.null,is_filtered_out.eq.false')
              .order('performance_score', { ascending: false, nullsFirst: false })
              .order('probability', { ascending: false });

            if (error) {
              console.error('[PREDICTIONS] Erro:', error.message);
              continue;
            }

            // Categoria com prioridade: elite_value > premium > recommended > exploratory
            const categoryRank: Record<string, number> = {
              elite_value: 0,
              premium: 1,
              recommended: 2,
              exploratory: 3,
            };
            const sorted = (data || []).slice().sort((a: any, b: any) => {
              const ra = categoryRank[a.category ?? 'exploratory'] ?? 3;
              const rb = categoryRank[b.category ?? 'exploratory'] ?? 3;
              if (ra !== rb) return ra - rb;
              return (b.performance_score ?? 0) - (a.performance_score ?? 0);
            });
            sorted.forEach((pred: any) => {
              if (!predictions[pred.match_id]) {
                predictions[pred.match_id] = [];
              }
              if (predictions[pred.match_id].length < 3) {
                predictions[pred.match_id].push(pred as Prediction);
              }
            });
            
            // Micro delay entre batches
            if (batches.indexOf(batch) < batches.length - 1) {
              await new Promise(r => setTimeout(r, 30));
            }
          } catch (err) {
            console.error('[PREDICTIONS] Erro no batch:', err);
          }
        }

        // Salvar no cache local
        requestCache.set(cacheKey, { data: predictions, timestamp: Date.now() });
        cleanOldCache();
        
        return predictions;
      })();
      
      pendingRequests.set(cacheKey, fetchPromise);
      
      try {
        return await fetchPromise;
      } finally {
        pendingRequests.delete(cacheKey);
      }
    },
    enabled: matchIds.length > 0,
    staleTime: 10 * 1000, // 10 segundos antes de considerar stale
    gcTime: 60 * 1000, // 1 minuto no cache
    refetchInterval: 20 * 1000, // Atualizar a cada 20 segundos
    refetchOnMount: 'always', // Sempre refetch ao montar
    refetchOnWindowFocus: false,
    retry: 1,
    retryDelay: 1000,
  });
};
