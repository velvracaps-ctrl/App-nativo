import { useEffect, useState } from "react";
import { refreshTelemetry, computeStats } from "@/lib/refreshTelemetry";

/**
 * Painel flutuante de telemetria. Ativa com:
 *  - URL: ?telemetry=1
 *  - localStorage: setItem("tipster:show-telemetry", "1")
 */
export function RefreshTelemetryPanel() {
  const [visible, setVisible] = useState(false);
  const [, force] = useState(0);

  useEffect(() => {
    const url = new URL(window.location.href);
    const flag =
      url.searchParams.get("telemetry") === "1" ||
      localStorage.getItem("tipster:show-telemetry") === "1";
    setVisible(flag);
    if (!flag) return;
    const unsub = refreshTelemetry.subscribe(() => force((n) => n + 1));
    const tick = setInterval(() => force((n) => n + 1), 2000);
    return () => {
      unsub();
      clearInterval(tick);
    };
  }, []);

  if (!visible) return null;

  const snap = refreshTelemetry.getSnapshot();
  const stats = computeStats(snap);

  return (
    <div className="fixed bottom-20 right-3 z-[9999] w-[280px] rounded-xl border border-border/60 bg-background/95 backdrop-blur p-3 shadow-2xl text-[11px] font-mono">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-primary">Refresh Telemetry</span>
        <button
          onClick={() => {
            refreshTelemetry.reset();
          }}
          className="text-muted-foreground hover:text-foreground underline"
        >
          reset
        </button>
      </div>

      <Row k="uptime" v={`${stats.uptimeMin} min`} />
      <Row k="refreshes (end)" v={snap.counts.refresh_end} />
      <Row k="skipped (throttle)" v={snap.counts.refresh_skipped_throttle} />
      <Row k="coalesced (realtime)" v={snap.counts.refresh_coalesced_realtime} />
      <Row k="“Atualizando…” shown" v={snap.counts.indicator_shown} />
      <Row
        k="indicator rate"
        v={`${stats.indicatorRate.toFixed(1)}%`}
      />
      <Row k="data changed" v={`${snap.counts.data_changed} (${stats.changeRate.toFixed(0)}%)`} />
      <Row k="data unchanged" v={snap.counts.data_unchanged} />
      <div className="h-px bg-border/50 my-1.5" />
      <Row k="samples" v={stats.samples} />
      <Row k="avg fetch" v={`${stats.avgMs} ms`} />
      <Row k="p50 / p95" v={`${stats.p50Ms} / ${stats.p95Ms} ms`} />
      <Row k="max fetch" v={`${stats.maxMs} ms`} />
      <Row k="last source" v={snap.lastSource} />
    </div>
  );
}

function Row({ k, v }: { k: string; v: string | number }) {
  return (
    <div className="flex items-center justify-between gap-2 leading-tight">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-foreground tabular-nums">{v}</span>
    </div>
  );
}

export default RefreshTelemetryPanel;