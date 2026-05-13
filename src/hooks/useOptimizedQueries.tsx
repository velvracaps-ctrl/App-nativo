import { useQuery, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useCallback, useRef } from 'react';
import { usePriorityRequest } from './useRequestThrottler';

// Cache de deduplicação para evitar queries duplicadas
const queryDedupeCache = new Map<string, { promise: Promise<any>; timestamp: number }>();
const DEDUPE_WINDOW = 50; // 50ms janela de deduplicação (mais rápido)

// Limpar cache de deduplicação periodicamente
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of queryDedupeCache.entries()) {
    if (now - value.timestamp > 5000) {
      queryDedupeCache.delete(key);
    }
  }
}, 10000);

interface OptimizedQueryConfig {
  priority?: 'high' | 'normal' | 'low';
  dedupe?: boolean;
  batchKey?: string;
}

export const useOptimizedQueries = () => {
  const queryClient = useQueryClient();
  const { highPriority, normalPriority, lowPriority } = usePriorityRequest();
  const batchQueueRef = useRef<Map<string, Array<{ id: string; resolve: (data: any) => void }>>>(new Map());

  // Query otimizada com rate limiting e deduplicação
  const optimizedQuery = useCallback(async <T,>(
    table: string,
    queryFn: () => Promise<{ data: T | null; error: any }>,
    config: OptimizedQueryConfig = {}
  ): Promise<T | null> => {
    const { priority = 'normal', dedupe = true } = config;
    
    // Criar chave única para deduplicação
    const dedupeKey = `${table}-${JSON.stringify(config)}`;
    
    // Verificar se há query em andamento
    if (dedupe && queryDedupeCache.has(dedupeKey)) {
      const cached = queryDedupeCache.get(dedupeKey)!;
      if (Date.now() - cached.timestamp < DEDUPE_WINDOW) {
        console.log(`[OPTIMIZED] Query deduplicada: ${table}`);
        return cached.promise;
      }
    }

    // Selecionar prioridade
    const priorityFn = priority === 'high' ? highPriority : priority === 'low' ? lowPriority : normalPriority;

    // Criar promise com rate limiting
    const promise = priorityFn(async () => {
      const { data, error } = await queryFn();
      if (error) {
        console.error(`[OPTIMIZED] Erro em ${table}:`, error);
        throw error;
      }
      return data;
    });

    // Cachear para deduplicação
    if (dedupe) {
      queryDedupeCache.set(dedupeKey, { promise, timestamp: Date.now() });
    }

    return promise;
  }, [highPriority, normalPriority, lowPriority]);

  // Batch query - agrupa múltiplas queries por ID em uma única
  const batchQuery = useCallback(<T,>(
    table: 'matches' | 'predictions' | 'profiles',
    id: string,
    selectColumns: string = '*'
  ): Promise<T | null> => {
    return new Promise((resolve) => {
      const key = `${table}-${selectColumns}`;
      
      if (!batchQueueRef.current.has(key)) {
        batchQueueRef.current.set(key, []);
        
        // Processar batch após 25ms (mais rápido)
        setTimeout(async () => {
          const queue = batchQueueRef.current.get(key) || [];
          batchQueueRef.current.delete(key);
          
          if (queue.length === 0) return;
          
          const ids = queue.map(q => q.id);
          console.log(`[OPTIMIZED] Batch query: ${table} com ${ids.length} IDs`);
          
          try {
            const { data, error } = await supabase
              .from(table as 'matches')
              .select(selectColumns)
              .in('id', ids);
            
            if (error) throw error;
            
            // Resolver cada promise com seu dado correspondente
            for (const item of queue) {
              const result = data?.find((d: any) => d.id === item.id) || null;
              item.resolve(result);
            }
          } catch (error) {
            console.error(`[OPTIMIZED] Erro em batch ${table}:`, error);
            for (const item of queue) {
              item.resolve(null);
            }
          }
        }, 25);
      }
      
      batchQueueRef.current.get(key)!.push({ id, resolve });
    });
  }, []);

  // Prefetch inteligente - carrega dados prováveis de serem usados
  const prefetch = useCallback(async (
    queryKey: string[],
    queryFn: () => Promise<any>
  ) => {
    // Verificar se já está no cache
    const cached = queryClient.getQueryData(queryKey);
    if (cached) return;

    // Prefetch com prioridade baixa
    try {
      await lowPriority(async () => {
        const data = await queryFn();
        queryClient.setQueryData(queryKey, data);
      });
    } catch (error) {
      // Erro silencioso para prefetch
      console.warn(`[OPTIMIZED] Prefetch falhou para ${queryKey.join('/')}:`, error);
    }
  }, [queryClient, lowPriority]);

  // Invalidação inteligente - só invalida se dados realmente mudaram
  const smartInvalidate = useCallback(async (
    queryKey: string[],
    checkFn?: () => Promise<boolean>
  ) => {
    if (checkFn) {
      const shouldInvalidate = await checkFn();
      if (!shouldInvalidate) {
        console.log(`[OPTIMIZED] Invalidação pulada: ${queryKey.join('/')}`);
        return;
      }
    }
    
    await queryClient.invalidateQueries({ queryKey });
  }, [queryClient]);

  return {
    optimizedQuery,
    batchQuery,
    prefetch,
    smartInvalidate,
  };
};

// Hook especializado para matches com todas as otimizações
export const useOptimizedMatches = (status?: 'live' | 'upcoming' | 'finished') => {
  const { optimizedQuery } = useOptimizedQueries();

  return useQuery({
    queryKey: ['matches-optimized', status],
    queryFn: async () => {
      return optimizedQuery(
        'matches',
        async () => {
          let query = supabase
            .from('matches')
            .select('*')
            .order('match_date', { ascending: true });

          if (status) {
            query = query.eq('status', status);
          }

          // Limites otimizados por status
          if (status === 'upcoming') {
            query = query.limit(200);
          } else if (status === 'finished') {
            query = query.limit(100);
          }

          return query;
        },
        { priority: status === 'live' ? 'high' : 'normal' }
      );
    },
    // Intervalos ultra-otimizados por status
    refetchInterval: status === 'live' ? 2000 : status === 'upcoming' ? 10000 : 30000,
    staleTime: status === 'live' ? 0 : 3000,
    gcTime: 60000,
  });
};
