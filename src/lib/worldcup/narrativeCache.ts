/**
 * Cache local da narrativa contextual da Copa 2026 por match_id.
 * - TTL padrão: 24h (jogos não-ao-vivo).
 * - Jogos ao vivo: TTL curto (30min) para refletir mudanças de cenário.
 * - Armazenado em localStorage para sobreviver a reloads.
 */
const KEY = "wc2026:narrative-cache:v1";
const METRICS_KEY = "wc2026:narrative-metrics:v1";
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;
export const LIVE_TTL_MS = 30 * 60 * 1000;

type Entry = { phrase: string; expiresAt: number };
type Store = Record<string, Entry>;

export type NarrativeCacheMetrics = {
  hits: number;
  misses: number;
  expired: number;
  writes: number;
  /** Última atualização (ms epoch). */
  updatedAt: number;
  /** Histórico em memória da sessão atual (não persistido). */
  recent: Array<{ at: number; matchId: string; kind: "hit" | "miss" | "expired" | "write" }>;
};

const MEM: { recent: NarrativeCacheMetrics["recent"]; listeners: Set<() => void> } = {
  recent: [],
  listeners: new Set(),
};

function readMetrics(): Omit<NarrativeCacheMetrics, "recent"> {
  try {
    const raw = localStorage.getItem(METRICS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* noop */ }
  return { hits: 0, misses: 0, expired: 0, writes: 0, updatedAt: 0 };
}

function writeMetrics(m: Omit<NarrativeCacheMetrics, "recent">) {
  try { localStorage.setItem(METRICS_KEY, JSON.stringify(m)); } catch { /* noop */ }
}

function bump(kind: "hit" | "miss" | "expired" | "write", matchId: string) {
  const m = readMetrics();
  if (kind === "hit") m.hits++;
  else if (kind === "miss") m.misses++;
  else if (kind === "expired") m.expired++;
  else if (kind === "write") m.writes++;
  m.updatedAt = Date.now();
  writeMetrics(m);

  MEM.recent.unshift({ at: Date.now(), matchId, kind });
  if (MEM.recent.length > 30) MEM.recent.length = 30;

  // Log dev-only para acompanhar economia de chamadas
  if (typeof import.meta !== "undefined" && (import.meta as any).env?.DEV) {
    const total = m.hits + m.misses;
    const ratio = total > 0 ? ((m.hits / total) * 100).toFixed(1) : "0.0";
    // eslint-disable-next-line no-console
    console.debug(
      `[wc2026/narrative-cache] ${kind} match=${matchId.slice(0, 8)} ` +
      `hits=${m.hits} misses=${m.misses} expired=${m.expired} hit-rate=${ratio}%`,
    );
  }

  MEM.listeners.forEach((l) => { try { l(); } catch { /* noop */ } });
}

export function getNarrativeCacheMetrics(): NarrativeCacheMetrics {
  return { ...readMetrics(), recent: [...MEM.recent] };
}

export function subscribeNarrativeCacheMetrics(fn: () => void): () => void {
  MEM.listeners.add(fn);
  return () => MEM.listeners.delete(fn);
}

export function resetNarrativeCacheMetrics() {
  writeMetrics({ hits: 0, misses: 0, expired: 0, writes: 0, updatedAt: Date.now() });
  MEM.recent.length = 0;
  MEM.listeners.forEach((l) => { try { l(); } catch { /* noop */ } });
}

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

function write(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* quota / storage indisponível — silencia */
  }
}

export function getCachedNarrative(matchId: string): string | null {
  if (!matchId) return null;
  const store = read();
  const entry = store[matchId];
  if (!entry) {
    bump("miss", matchId);
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    delete store[matchId];
    write(store);
    bump("expired", matchId);
    return null;
  }
  bump("hit", matchId);
  return entry.phrase;
}

export function setCachedNarrative(
  matchId: string,
  phrase: string,
  ttlMs: number = DEFAULT_TTL_MS,
) {
  if (!matchId || !phrase) return;
  const store = read();
  // GC oportunista de entradas expiradas
  const now = Date.now();
  for (const k of Object.keys(store)) {
    if (store[k].expiresAt < now) delete store[k];
  }
  store[matchId] = { phrase, expiresAt: now + ttlMs };
  write(store);
  bump("write", matchId);
}