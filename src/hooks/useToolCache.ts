import { useCallback, useRef, useState } from "react";

/**
 * Cache local persistente para ferramentas Premium/Elite.
 * - Hidrata estado inicial do localStorage (zero "tela escura")
 * - Mantém último resultado quando a nova leitura volta vazia
 * - Expõe timestamp do último dado válido
 */
export function useToolCache<T>(key: string, fallback: T, ttlMs: number = 1000 * 60 * 60 * 6) {
  const storageKey = `tool-cache:${key}`;
  const isEmpty = (v: T): boolean => {
    if (v == null) return true;
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === "object") return Object.keys(v as any).length === 0;
    return false;
  };

  const initial = (() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(storageKey) : null;
      if (!raw) return { data: fallback, savedAt: null as number | null, fromCache: false };
      const parsed = JSON.parse(raw) as { data: T; savedAt: number };
      if (Date.now() - parsed.savedAt > ttlMs) {
        return { data: fallback, savedAt: null as number | null, fromCache: false };
      }
      return { data: parsed.data, savedAt: parsed.savedAt, fromCache: true };
    } catch {
      return { data: fallback, savedAt: null as number | null, fromCache: false };
    }
  })();

  const [data, setDataState] = useState<T>(initial.data);
  const [savedAt, setSavedAt] = useState<number | null>(initial.savedAt);
  const [fromCache, setFromCache] = useState<boolean>(initial.fromCache);
  const lastValidRef = useRef<T>(initial.data);

  const setData = useCallback(
    (next: T) => {
      if (isEmpty(next)) {
        // Mantém último resultado bom; apenas marca que está usando cache.
        if (!isEmpty(lastValidRef.current)) {
          setDataState(lastValidRef.current);
          setFromCache(true);
        } else {
          setDataState(next);
          setFromCache(false);
        }
        return;
      }
      lastValidRef.current = next;
      setDataState(next);
      const now = Date.now();
      setSavedAt(now);
      setFromCache(false);
      try {
        localStorage.setItem(storageKey, JSON.stringify({ data: next, savedAt: now }));
      } catch {
        /* quota / private mode — ignore */
      }
    },
    [storageKey]
  );

  return { data, setData, savedAt, fromCache };
}

export function formatRelativeTime(ts: number | null): string {
  if (!ts) return "";
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `há ${h}h`;
  return `há ${Math.floor(h / 24)}d`;
}