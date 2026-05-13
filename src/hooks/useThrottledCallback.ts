import { useEffect, useMemo, useRef } from "react";

/**
 * Throttle: garante que `fn` execute no máximo a cada `waitMs`.
 * - Primeira chamada dispara imediatamente (leading)
 * - Chamadas subsequentes dentro da janela são coalescidas em UMA execução trailing
 * - Limpa timer no unmount
 */
export function useThrottledCallback<TArgs extends any[]>(
  fn: (...args: TArgs) => void,
  waitMs: number
) {
  const fnRef = useRef(fn);
  const lastRunRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingArgsRef = useRef<TArgs | null>(null);

  useEffect(() => {
    fnRef.current = fn;
  }, [fn]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return useMemo(() => {
    const flush = () => {
      timerRef.current = null;
      if (pendingArgsRef.current) {
        lastRunRef.current = Date.now();
        const args = pendingArgsRef.current;
        pendingArgsRef.current = null;
        fnRef.current(...args);
      }
    };

    return (...args: TArgs) => {
      const now = Date.now();
      const elapsed = now - lastRunRef.current;
      if (elapsed >= waitMs) {
        lastRunRef.current = now;
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
          pendingArgsRef.current = null;
        }
        fnRef.current(...args);
      } else {
        pendingArgsRef.current = args;
        if (!timerRef.current) {
          timerRef.current = setTimeout(flush, waitMs - elapsed);
        }
      }
    };
  }, [waitMs]);
}

/**
 * Debounce: agenda execução `waitMs` após a última chamada.
 * Útil para coalescer rajadas de eventos (realtime, scroll, resize).
 */
export function useDebouncedCallback<TArgs extends any[]>(
  fn: (...args: TArgs) => void,
  waitMs: number
) {
  const fnRef = useRef(fn);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fnRef.current = fn;
  }, [fn]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return useMemo(
    () =>
      (...args: TArgs) => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          fnRef.current(...args);
        }, waitMs);
      },
    [waitMs]
  );
}