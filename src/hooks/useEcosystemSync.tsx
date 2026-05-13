import { useEffect, useCallback, useState, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useResilientFunctions } from './useResilientFunctions';

interface SyncStatus {
  isRunning: boolean;
  lastSync: Date | null;
  lastResult: 'success' | 'partial' | 'error' | null;
  stats: {
    matches: number;
    predictions: number;
    liveMatches: number;
    accuracy: number;
  };
}

// Cache global para stats - evita requisições repetidas
const statsCache = {
  data: { matches: 0, predictions: 0, liveMatches: 0, accuracy: 0 },
  lastFetch: 0
};
const STATS_CACHE_DURATION = 2 * 60 * 1000; // 2 minutos (mais rápido)

export const useEcosystemSync = () => {
  const queryClient = useQueryClient();
  const { invokeWithRetry, invokeSilent } = useResilientFunctions();
  const [status, setStatus] = useState<SyncStatus>({
    isRunning: false,
    lastSync: null,
    lastResult: null,
    stats: statsCache.data
  });
  
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isRunningRef = useRef(false);
  const isMountedRef = useRef(true);

  // Função para buscar estatísticas - COM CACHE
  const fetchStats = useCallback(async () => {
    // Usar cache se disponível
    const now = Date.now();
    if (now - statsCache.lastFetch < STATS_CACHE_DURATION) {
      if (isMountedRef.current) {
        setStatus(prev => ({ ...prev, stats: statsCache.data }));
      }
      return;
    }

    try {
      // Buscar contagens amplas de todos os status
      const [liveResult, upcomingResult, finishedResult, resultsData] = await Promise.all([
        supabase.from('matches').select('id').eq('status', 'live').limit(300),
        supabase.from('matches').select('id').eq('status', 'upcoming').limit(500),
        supabase.from('matches').select('id').eq('status', 'finished').limit(300),
        supabase.from('prediction_results').select('was_accurate').limit(2000)
      ]);

      let accuracy = 0;
      if (resultsData.data && resultsData.data.length > 0) {
        const totalValidated = resultsData.data.length;
        const correctPredictions = resultsData.data.filter(r => r.was_accurate).length;
        accuracy = (correctPredictions / totalValidated) * 100;
      }

      const totalMatches = (liveResult.data?.length || 0) + 
                          (upcomingResult.data?.length || 0) + 
                          (finishedResult.data?.length || 0);

      const newStats = {
        matches: totalMatches,
        predictions: resultsData.data?.length || 0,
        liveMatches: liveResult.data?.length || 0,
        accuracy: Math.round(accuracy)
      };

      statsCache.data = newStats;
      statsCache.lastFetch = now;

      if (isMountedRef.current) {
        setStatus(prev => ({ ...prev, stats: newStats }));
      }
    } catch (error) {
      console.warn('[ECOSYSTEM] Erro ao buscar stats:', error);
    }
  }, []);

  // Sincronização principal - intervalos muito mais longos
  const runSync = useCallback(async (showToast = false) => {
    if (isRunningRef.current) {
      return null;
    }

    isRunningRef.current = true;
    if (isMountedRef.current) {
      setStatus(prev => ({ ...prev, isRunning: true }));
    }
    
    try {
      console.log('[ECOSYSTEM] 🔄 Iniciando sincronização...');
      
      const { data, error } = await invokeWithRetry('master-sync', {}, {
        maxRetries: 2,
        baseDelay: 5000,
      });
      
      if (error) {
        console.warn('[ECOSYSTEM] Sync falhou:', error.message);
        if (isMountedRef.current) {
          setStatus(prev => ({ ...prev, isRunning: false, lastResult: 'error' }));
        }
        isRunningRef.current = false;
        return null;
      }

      const syncData = data as { success?: boolean } | null;
      
      if (isMountedRef.current) {
        setStatus(prev => ({
          ...prev,
          isRunning: false,
          lastSync: new Date(),
          lastResult: syncData?.success ? 'success' : 'partial'
        }));
      }

      if (showToast) {
        toast.success('Sistema sincronizado!');
      }

      isRunningRef.current = false;
      return data;
    } catch (error) {
      console.warn('[ECOSYSTEM] Erro na sincronização:', error);
      if (isMountedRef.current) {
        setStatus(prev => ({ ...prev, isRunning: false, lastResult: 'error' }));
      }
      isRunningRef.current = false;
      return null;
    }
  }, [invokeWithRetry]);

  // Atualização de jogos ao vivo - simplificada
  const updateLiveMatches = useCallback(async () => {
    try {
      await invokeSilent('fetch-matches');
    } catch (error) {
      // Silencioso
    }
  }, [invokeSilent]);

  // Cleanup ao desmontar
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Setup passivo no client:
  // - busca stats periodicamente
  // - NÃO dispara master-sync automaticamente ao abrir a tela
  // As análises e sincronizações globais devem vir apenas do backend/cron
  useEffect(() => {
    // Stats inicial imediato após 500ms
    const statsTimeout = setTimeout(fetchStats, 500);

    // Atualização de stats a cada 1 minuto
    const statsInterval = setInterval(fetchStats, 60 * 1000);

    return () => {
      clearTimeout(statsTimeout);
      clearInterval(statsInterval);
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, [fetchStats]);

  return {
    status,
    runSync,
    updateLiveMatches,
    fetchStats
  };
};
