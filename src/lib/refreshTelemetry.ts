/**
 * Telemetria leve para o ciclo de refresh dos Premium Tools.
 * - 100% in-memory + snapshot em localStorage (sem rede)
 * - Permite ajustar throttle/debounce com dados reais (contagem, médias, p95)
 */

export type RefreshEventType =
  | "refresh_start"
  | "refresh_end"
  | "refresh_skipped_throttle"
  | "refresh_coalesced_realtime"
  | "indicator_shown"
  | "data_changed"
  | "data_unchanged";

export interface RefreshSample {
  ts: number;
  durationMs: number;
  changed: boolean;
  source: "initial" | "realtime" | "manual" | "unknown";
}

interface TelemetryState {
  startedAt: number;
  counts: Record<RefreshEventType, number>;
  fetchDurations: number[]; // últimas N
  samples: RefreshSample[]; // últimas N
  lastSource: RefreshSample["source"];
}

const STORAGE_KEY = "tipster:refresh-telemetry";
const MAX_SAMPLES = 100;

function emptyCounts(): Record<RefreshEventType, number> {
  return {
    refresh_start: 0,
    refresh_end: 0,
    refresh_skipped_throttle: 0,
    refresh_coalesced_realtime: 0,
    indicator_shown: 0,
    data_changed: 0,
    data_unchanged: 0,
  };
}

function hydrate(): TelemetryState {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TelemetryState>;
      return {
        startedAt: parsed.startedAt ?? Date.now(),
        counts: { ...emptyCounts(), ...(parsed.counts ?? {}) },
        fetchDurations: parsed.fetchDurations ?? [],
        samples: parsed.samples ?? [],
        lastSource: parsed.lastSource ?? "unknown",
      };
    }
  } catch {
    /* ignore */
  }
  return {
    startedAt: Date.now(),
    counts: emptyCounts(),
    fetchDurations: [],
    samples: [],
    lastSource: "unknown",
  };
}

let state: TelemetryState = hydrate();
let pendingStart: { ts: number; source: RefreshSample["source"] } | null = null;
const listeners = new Set<() => void>();
let persistTimer: ReturnType<typeof setTimeout> | null = null;

function persistSoon() {
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* quota */
    }
  }, 1000);
}

function notify() {
  listeners.forEach((l) => l());
  persistSoon();
}

export const refreshTelemetry = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getSnapshot(): TelemetryState {
    return state;
  },
  markStart(source: RefreshSample["source"] = "unknown") {
    state.counts.refresh_start += 1;
    state.lastSource = source;
    pendingStart = { ts: Date.now(), source };
    notify();
  },
  markEnd(changed: boolean) {
    state.counts.refresh_end += 1;
    state.counts[changed ? "data_changed" : "data_unchanged"] += 1;
    if (pendingStart) {
      const duration = Date.now() - pendingStart.ts;
      state.fetchDurations.push(duration);
      if (state.fetchDurations.length > MAX_SAMPLES) state.fetchDurations.shift();
      state.samples.push({
        ts: pendingStart.ts,
        durationMs: duration,
        changed,
        source: pendingStart.source,
      });
      if (state.samples.length > MAX_SAMPLES) state.samples.shift();
      pendingStart = null;
    }
    notify();
  },
  markSkippedThrottle() {
    state.counts.refresh_skipped_throttle += 1;
    notify();
  },
  markCoalescedRealtime() {
    state.counts.refresh_coalesced_realtime += 1;
    notify();
  },
  markIndicatorShown() {
    state.counts.indicator_shown += 1;
    notify();
  },
  reset() {
    state = {
      startedAt: Date.now(),
      counts: emptyCounts(),
      fetchDurations: [],
      samples: [],
      lastSource: "unknown",
    };
    pendingStart = null;
    notify();
  },
};

export function computeStats(s: TelemetryState) {
  const durations = s.fetchDurations;
  const n = durations.length;
  const avg = n ? durations.reduce((a, b) => a + b, 0) / n : 0;
  const sorted = [...durations].sort((a, b) => a - b);
  const p = (q: number) =>
    n ? sorted[Math.min(n - 1, Math.floor(q * (n - 1)))] : 0;
  const totalEnd = s.counts.refresh_end || 1;
  const indicatorRate = (s.counts.indicator_shown / totalEnd) * 100;
  const changeRate = (s.counts.data_changed / totalEnd) * 100;
  return {
    samples: n,
    avgMs: Math.round(avg),
    p50Ms: Math.round(p(0.5)),
    p95Ms: Math.round(p(0.95)),
    maxMs: Math.round(p(1)),
    indicatorRate,
    changeRate,
    uptimeMin: Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)),
  };
}