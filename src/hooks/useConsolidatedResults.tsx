import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

interface ConsolidatedResult {
  id: string;
  prediction_id: string;
  match_id: string;
  market_name: string;
  predicted_probability: number;
  actual_result: boolean;
  was_accurate: boolean;
  brier_score: number | null;
  calculated_at: string;
}

interface UseConsolidatedResultsReturn {
  results: ConsolidatedResult[];
  loading: boolean;
  isConsolidated: boolean;
  hasPredictions: boolean;
  accuracyStats: {
    total: number;
    correct: number;
    accuracy: number;
  };
  refetch: () => void;
}

// Cache local para evitar re-fetches desnecessários
const resultsCache = new Map<string, {
  results: ConsolidatedResult[];
  hasPredictions: boolean;
  timestamp: number;
}>();

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export const useConsolidatedResults = (
  matchId: string, 
  matchStatus: string
): UseConsolidatedResultsReturn => {
  const [results, setResults] = useState<ConsolidatedResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isConsolidated, setIsConsolidated] = useState(false);
  const [hasPredictions, setHasPredictions] = useState(true);
  const fetchedRef = useRef(false);

  const fetchResults = useCallback(async (forceRefresh = false) => {
    if (!matchId || matchStatus !== 'finished') {
      setResults([]);
      setLoading(false);
      return;
    }

    // Verificar cache local primeiro
    const cacheKey = `consolidated_${matchId}`;
    const cached = resultsCache.get(cacheKey);
    
    if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_TTL) {
      setResults(cached.results);
      setHasPredictions(cached.hasPredictions);
      setIsConsolidated(cached.results.length > 0);
      setLoading(false);
      console.log('[useConsolidatedResults] Usando cache local');
      return;
    }

    setLoading(true);

    try {
      // Buscar resultados consolidados
      const { data, error } = await supabase
        .from('prediction_results')
        .select('*')
        .eq('match_id', matchId);

      if (error) throw error;

      if (data && data.length > 0) {
        setResults(data);
        setIsConsolidated(true);
        setHasPredictions(true);
        
        // Salvar no cache
        resultsCache.set(cacheKey, {
          results: data,
          hasPredictions: true,
          timestamp: Date.now()
        });
        
        console.log('[useConsolidatedResults] Resultados consolidados carregados:', data.length);
      } else {
        // Verificar se existem predições (mesmo sem resultados consolidados)
        const { data: predictions, error: predError } = await supabase
          .from('predictions')
          .select('id')
          .eq('match_id', matchId)
          .limit(1);

        const hasAnyPredictions = predictions && predictions.length > 0;
        
        setResults([]);
        setIsConsolidated(false);
        setHasPredictions(hasAnyPredictions);
        
        // Salvar no cache
        resultsCache.set(cacheKey, {
          results: [],
          hasPredictions: hasAnyPredictions,
          timestamp: Date.now()
        });
        
        console.log('[useConsolidatedResults] Sem resultados consolidados, tem predições:', hasAnyPredictions);
      }
    } catch (error) {
      console.error('[useConsolidatedResults] Erro ao buscar resultados:', error);
    } finally {
      setLoading(false);
    }
  }, [matchId, matchStatus]);

  useEffect(() => {
    // Evitar múltiplos fetches desnecessários
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      fetchResults();
    }
  }, [fetchResults]);

  // Reset quando matchId mudar
  useEffect(() => {
    fetchedRef.current = false;
  }, [matchId]);

  const accuracyStats = {
    total: results.length,
    correct: results.filter(r => r.was_accurate).length,
    accuracy: results.length > 0 
      ? (results.filter(r => r.was_accurate).length / results.length) * 100 
      : 0
  };

  return {
    results,
    loading,
    isConsolidated,
    hasPredictions,
    accuracyStats,
    refetch: () => fetchResults(true),
  };
};

// Função utilitária para limpar o cache (útil para debugging)
export const clearConsolidatedResultsCache = () => {
  resultsCache.clear();
  console.log('[useConsolidatedResults] Cache limpo');
};

// Função para invalidar cache de um jogo específico
export const invalidateMatchResultsCache = (matchId: string) => {
  resultsCache.delete(`consolidated_${matchId}`);
  console.log('[useConsolidatedResults] Cache invalidado para:', matchId);
};
