import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PredictionResult {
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

// Cache local para evitar re-fetches
const resultsCache = new Map<string, {
  results: PredictionResult[];
  timestamp: number;
}>();

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export const usePredictionResults = (matchId: string, matchStatus: string) => {
  const [results, setResults] = useState<PredictionResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [validated, setValidated] = useState(false);
  const fetchedRef = useRef(false);

  const fetchResults = useCallback(async () => {
    if (!matchId) return;

    // Verificar cache primeiro
    const cacheKey = `results_${matchId}`;
    const cached = resultsCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      setResults(cached.results);
      setValidated(cached.results.length > 0);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('prediction_results')
        .select('*')
        .eq('match_id', matchId);

      if (error) throw error;
      
      if (data && data.length > 0) {
        setResults(data);
        setValidated(true);
        
        // Salvar no cache
        resultsCache.set(cacheKey, {
          results: data,
          timestamp: Date.now()
        });
      } else {
        setResults([]);
        setValidated(false);
        
        // Cache negativo também
        resultsCache.set(cacheKey, {
          results: [],
          timestamp: Date.now()
        });
      }
    } catch (error) {
      console.error('[usePredictionResults] Erro ao buscar resultados:', error);
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    // Evitar múltiplos fetches
    if (!fetchedRef.current && matchId) {
      fetchedRef.current = true;
      fetchResults();
    }
  }, [fetchResults, matchId]);

  // Reset quando matchId mudar
  useEffect(() => {
    fetchedRef.current = false;
  }, [matchId]);

  const getResultForPrediction = (predictionId: string) => {
    return results.find(r => r.prediction_id === predictionId);
  };

  const getResultByMarketName = (marketName: string) => {
    return results.find(r => r.market_name === marketName);
  };

  const accuracyStats = {
    total: results.length,
    correct: results.filter(r => r.was_accurate).length,
    accuracy: results.length > 0 
      ? (results.filter(r => r.was_accurate).length / results.length) * 100 
      : 0
  };

  // Converter resultados consolidados para formato de predições (para InlineMatchAnalysis)
  const consolidatedPredictions = results.map(r => ({
    market: r.market_name,
    probability: r.predicted_probability,
    trend: "up" as const,
    isCorrect: r.was_accurate,
    actualResult: r.actual_result
  }));

  return {
    results,
    loading,
    validated,
    getResultForPrediction,
    getResultByMarketName,
    accuracyStats,
    consolidatedPredictions, // Nova propriedade!
    hasConsolidatedResults: results.length > 0,
    refetch: fetchResults,
  };
};

// Função utilitária para limpar cache
export const clearPredictionResultsCache = () => {
  resultsCache.clear();
};

// Função para invalidar cache de um jogo específico
export const invalidateMatchCache = (matchId: string) => {
  resultsCache.delete(`results_${matchId}`);
};
