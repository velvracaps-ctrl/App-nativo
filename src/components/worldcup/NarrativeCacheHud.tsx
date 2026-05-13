import { useEffect, useState } from "react";
import {
  getNarrativeCacheMetrics,
  subscribeNarrativeCacheMetrics,
  resetNarrativeCacheMetrics,
  type NarrativeCacheMetrics,
} from "@/lib/worldcup/narrativeCache";

/**
 * HUD dev-only de telemetria do cache de narrativa contextual da Copa 2026.
 * Renderiza apenas em DEV. Mostra hits/misses, hit-rate e chamadas economizadas
 * ao endpoint wc2026-classify-game-context.
 */
export const NarrativeCacheHud = () => {
  const isDev =
    typeof import.meta !== "undefined" && (import.meta as any).env?.DEV;
  const [metrics, setMetrics] = useState<NarrativeCacheMetrics | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isDev) return;
    setMetrics(getNarrativeCacheMetrics());
    const unsub = subscribeNarrativeCacheMetrics(() =>
      setMetrics(getNarrativeCacheMetrics()),
    );
    return () => { unsub(); };
  }, [isDev]);

  if (!isDev || !metrics) return null;

  const total = metrics.hits + metrics.misses;
  const rate = total > 0 ? ((metrics.hits / total) * 100).toFixed(1) : "0.0";

  return (
    <div
      className="fixed bottom-20 right-3 z-[60] select-none font-mono text-[10px] leading-tight"
      aria-hidden
    >
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full border border-primary/40 bg-background/80 px-2.5 py-1 text-primary backdrop-blur-md shadow-sm hover:bg-background"
          title="Cache de narrativa — clique para detalhes"
        >
          ⚡ {metrics.hits}/{total} · {rate}%
        </button>
      ) : (
        <div className="w-[240px] rounded-xl border border-border/60 bg-background/95 p-3 backdrop-blur-md shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-semibold text-primary">Narrative Cache</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              ✕
            </button>
          </div>
          <dl className="grid grid-cols-2 gap-y-1 text-foreground/80">
            <dt>Hits</dt><dd className="text-right text-emerald-400">{metrics.hits}</dd>
            <dt>Misses</dt><dd className="text-right text-foreground">{metrics.misses}</dd>
            <dt>Expired</dt><dd className="text-right text-amber-400">{metrics.expired}</dd>
            <dt>Writes</dt><dd className="text-right">{metrics.writes}</dd>
            <dt>Hit-rate</dt><dd className="text-right">{rate}%</dd>
            <dt>Saved calls</dt><dd className="text-right text-primary">{metrics.hits}</dd>
          </dl>
          {metrics.recent.length > 0 && (
            <div className="mt-2 max-h-28 overflow-y-auto border-t border-border/40 pt-1.5">
              {metrics.recent.slice(0, 8).map((r, i) => (
                <div key={i} className="flex justify-between gap-2 text-[9px] text-muted-foreground">
                  <span className={
                    r.kind === "hit" ? "text-emerald-400" :
                    r.kind === "expired" ? "text-amber-400" :
                    r.kind === "write" ? "text-primary" : "text-foreground/60"
                  }>{r.kind}</span>
                  <span className="truncate">{r.matchId.slice(0, 8)}</span>
                  <span>{new Date(r.at).toLocaleTimeString("pt-BR", { hour12: false })}</span>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => resetNarrativeCacheMetrics()}
            className="mt-2 w-full rounded-md border border-border/50 py-1 text-[10px] text-muted-foreground hover:bg-muted/30"
          >
            reset
          </button>
        </div>
      )}
    </div>
  );
};

export default NarrativeCacheHud;