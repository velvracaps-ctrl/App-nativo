import { useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface RetryOptions {
  maxRetries?: number;
  baseDelay?: number;
  maxDelay?: number;
  onRetry?: (attempt: number, error: Error) => void;
  priority?: 'high' | 'normal' | 'low';
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  priority: 'normal',
};

// Exponential backoff com jitter para evitar thundering herd
function calculateDelay(attempt: number, baseDelay: number, maxDelay: number): number {
  const exponentialDelay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
  // Jitter de 20% para distribuir requests
  const jitter = exponentialDelay * 0.2 * Math.random();
  return exponentialDelay + jitter;
}

// Sleep helper
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Global rate limiting - máximo de chamadas simultâneas por função
const activeCalls = new Map<string, number>();
const MAX_CONCURRENT_CALLS = 3;

// Fila global para gerenciar chamadas
const callQueue = new Map<string, Array<() => Promise<void>>>();

export const useResilientFunctions = () => {
  const inFlightRef = useRef<Set<string>>(new Set());

  // Aguarda slot disponível para função específica
  const waitForSlot = useCallback(async (functionName: string): Promise<void> => {
    const current = activeCalls.get(functionName) || 0;
    
    if (current < MAX_CONCURRENT_CALLS) {
      activeCalls.set(functionName, current + 1);
      return;
    }
    
    // Aguardar liberação
    return new Promise((resolve) => {
      if (!callQueue.has(functionName)) {
        callQueue.set(functionName, []);
      }
      callQueue.get(functionName)!.push(async () => {
        resolve();
      });
    });
  }, []);

  // Libera slot após conclusão
  const releaseSlot = useCallback((functionName: string) => {
    const current = activeCalls.get(functionName) || 1;
    activeCalls.set(functionName, Math.max(0, current - 1));
    
    // Processar próximo da fila
    const queue = callQueue.get(functionName);
    if (queue && queue.length > 0) {
      const next = queue.shift();
      if (next) {
        activeCalls.set(functionName, (activeCalls.get(functionName) || 0) + 1);
        next();
      }
    }
  }, []);

  // Invoke function com retry automático, deduplicação e rate limiting
  const invokeWithRetry = useCallback(async <T = unknown>(
    functionName: string,
    body?: Record<string, unknown>,
    options: RetryOptions = {}
  ): Promise<{ data: T | null; error: Error | null }> => {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    const requestKey = `${functionName}-${JSON.stringify(body || {})}`;

    // Deduplicar chamadas simultâneas
    if (inFlightRef.current.has(requestKey)) {
      console.log(`[RESILIENT] Chamada duplicada ignorada: ${functionName}`);
      return { data: null, error: null };
    }

    inFlightRef.current.add(requestKey);

    // Aguardar slot disponível (rate limiting)
    await waitForSlot(functionName);

    let lastError: Error | null = null;

    try {
      for (let attempt = 0; attempt <= opts.maxRetries!; attempt++) {
        try {
          if (attempt > 0) {
            const delay = calculateDelay(attempt - 1, opts.baseDelay!, opts.maxDelay!);
            console.log(`[RESILIENT] Retry ${attempt}/${opts.maxRetries} para ${functionName} em ${delay}ms`);
            await sleep(delay);
          }

          const { data, error } = await supabase.functions.invoke<T>(functionName, {
            body: body || {}
          });

          if (error) {
            // Erros que não devem ser retentados
            if (error.message?.includes('401') || error.message?.includes('403')) {
              throw error;
            }
            throw error;
          }

          return { data, error: null };
        } catch (err) {
          lastError = err instanceof Error ? err : new Error(String(err));
          
          if (attempt < opts.maxRetries!) {
            console.warn(`[RESILIENT] Tentativa ${attempt + 1} falhou para ${functionName}:`, lastError.message);
            opts.onRetry?.(attempt + 1, lastError);
          }
        }
      }

      console.error(`[RESILIENT] Todas as tentativas falharam para ${functionName}:`, lastError);
      return { data: null, error: lastError };
    } finally {
      inFlightRef.current.delete(requestKey);
      releaseSlot(functionName);
    }
  }, [waitForSlot, releaseSlot]);

  // Invoke silencioso (não lança erro, apenas loga)
  const invokeSilent = useCallback(async <T = unknown>(
    functionName: string,
    body?: Record<string, unknown>
  ): Promise<T | null> => {
    const { data, error } = await invokeWithRetry<T>(functionName, body, { maxRetries: 2 });
    if (error) {
      console.warn(`[RESILIENT] Falha silenciosa em ${functionName}:`, error.message);
    }
    return data;
  }, [invokeWithRetry]);

  // Estatísticas de chamadas ativas
  const getStats = useCallback(() => ({
    activeCalls: Object.fromEntries(activeCalls),
    queuedCalls: Object.fromEntries(
      Array.from(callQueue.entries()).map(([k, v]) => [k, v.length])
    ),
  }), []);

  return { invokeWithRetry, invokeSilent, getStats };
};
