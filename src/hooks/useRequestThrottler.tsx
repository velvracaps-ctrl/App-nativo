import { useCallback, useRef } from 'react';

interface ThrottleConfig {
  maxRequestsPerSecond: number;
  burstLimit: number;
  cooldownMs: number;
}

interface RequestStats {
  requestsThisSecond: number;
  lastReset: number;
  burstCount: number;
  lastBurstReset: number;
  isThrottled: boolean;
  throttledUntil: number;
}

// Configuração global de rate limiting para proteger o backend
const DEFAULT_CONFIG: ThrottleConfig = {
  maxRequestsPerSecond: 20, // 20 req/s por usuário
  burstLimit: 50, // Permite burst de 50 requests
  cooldownMs: 2000, // 2s de cooldown se exceder
};

// Estado global compartilhado entre todas as instâncias
const globalStats: RequestStats = {
  requestsThisSecond: 0,
  lastReset: Date.now(),
  burstCount: 0,
  lastBurstReset: Date.now(),
  isThrottled: false,
  throttledUntil: 0,
};

// Fila de requests pendentes
const pendingQueue: Array<{
  resolve: () => void;
  reject: (error: Error) => void;
  priority: number;
}> = [];

// Processa a fila de requests
const processQueue = () => {
  if (pendingQueue.length === 0) return;
  
  const now = Date.now();
  
  // Reset contador a cada segundo
  if (now - globalStats.lastReset > 1000) {
    globalStats.requestsThisSecond = 0;
    globalStats.lastReset = now;
  }
  
  // Reset burst a cada 10 segundos
  if (now - globalStats.lastBurstReset > 10000) {
    globalStats.burstCount = 0;
    globalStats.lastBurstReset = now;
  }
  
  // Verificar se ainda está em cooldown
  if (globalStats.isThrottled && now < globalStats.throttledUntil) {
    return;
  }
  
  globalStats.isThrottled = false;
  
  // Processar requests da fila (ordenar por prioridade)
  pendingQueue.sort((a, b) => b.priority - a.priority);
  
  while (pendingQueue.length > 0 && globalStats.requestsThisSecond < DEFAULT_CONFIG.maxRequestsPerSecond) {
    const request = pendingQueue.shift();
    if (request) {
      globalStats.requestsThisSecond++;
      globalStats.burstCount++;
      request.resolve();
    }
  }
};

// Processar fila a cada 50ms
setInterval(processQueue, 50);

export const useRequestThrottler = () => {
  const configRef = useRef<ThrottleConfig>(DEFAULT_CONFIG);

  // Aguarda slot disponível para fazer request
  const acquireSlot = useCallback((priority: number = 1): Promise<void> => {
    return new Promise((resolve, reject) => {
      const now = Date.now();
      
      // Reset contador a cada segundo
      if (now - globalStats.lastReset > 1000) {
        globalStats.requestsThisSecond = 0;
        globalStats.lastReset = now;
      }
      
      // Verificar burst limit
      if (globalStats.burstCount >= configRef.current.burstLimit) {
        globalStats.isThrottled = true;
        globalStats.throttledUntil = now + configRef.current.cooldownMs;
        console.warn('[THROTTLER] Burst limit atingido, cooldown ativado');
      }
      
      // Se não está throttled e tem slot, executar imediatamente
      if (!globalStats.isThrottled && globalStats.requestsThisSecond < configRef.current.maxRequestsPerSecond) {
        globalStats.requestsThisSecond++;
        globalStats.burstCount++;
        resolve();
        return;
      }
      
      // Adicionar à fila
      pendingQueue.push({ resolve, reject, priority });
      
      // Timeout de 30 segundos para evitar requests eternamente pendentes
      setTimeout(() => {
        const index = pendingQueue.findIndex(p => p.resolve === resolve);
        if (index !== -1) {
          pendingQueue.splice(index, 1);
          reject(new Error('Request timeout - throttle queue'));
        }
      }, 30000);
    });
  }, []);

  // Wrapper para funções que precisam de rate limiting
  const throttle = useCallback(async <T,>(
    fn: () => Promise<T>,
    priority: number = 1
  ): Promise<T> => {
    await acquireSlot(priority);
    return fn();
  }, [acquireSlot]);

  // Retorna estatísticas atuais
  const getStats = useCallback(() => ({
    requestsThisSecond: globalStats.requestsThisSecond,
    burstCount: globalStats.burstCount,
    isThrottled: globalStats.isThrottled,
    queueLength: pendingQueue.length,
  }), []);

  return { throttle, acquireSlot, getStats };
};

// Hook para requests com prioridade automática
export const usePriorityRequest = () => {
  const { throttle } = useRequestThrottler();

  // Prioridade alta para dados críticos (jogos ao vivo)
  const highPriority = useCallback(<T,>(fn: () => Promise<T>) => throttle(fn, 10), [throttle]);
  
  // Prioridade normal para dados regulares
  const normalPriority = useCallback(<T,>(fn: () => Promise<T>) => throttle(fn, 5), [throttle]);
  
  // Prioridade baixa para dados não urgentes
  const lowPriority = useCallback(<T,>(fn: () => Promise<T>) => throttle(fn, 1), [throttle]);

  return { highPriority, normalPriority, lowPriority };
};
