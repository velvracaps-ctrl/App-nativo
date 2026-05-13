import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

type CronRun = {
  id: string;
  mode: string;
  trigger: string | null;
  started_at: string;
  finished_at: string | null;
  duration_ms: number | null;
  success: boolean;
  sent_count: number;
  error_count: number;
  skipped: boolean;
  skip_reason: string | null;
  error_message: string | null;
};

type SendMetric = {
  id: string;
  endpoint: string;
  mode: string | null;
  success: boolean;
  status_code: number | null;
  attempts: number;
  duration_ms: number;
  error_message: string | null;
  created_at: string;
};

function fmtMs(ms: number | null | undefined) {
  if (ms == null) return "—";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function AdminTelegramMetrics() {
  const [runs, setRuns] = useState<CronRun[]>([]);
  const [sends, setSends] = useState<SendMetric[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const [runsRes, sendsRes] = await Promise.all([
      supabase
        .from("telegram_cron_runs")
        .select("*")
        .gte("started_at", since)
        .order("started_at", { ascending: false })
        .limit(50),
      supabase
        .from("telegram_send_metrics")
        .select("*")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    setRuns((runsRes.data as CronRun[]) ?? []);
    setSends((sendsRes.data as SendMetric[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, []);

  const summary = useMemo(() => {
    const sendsTotal = sends.length;
    const sendsOk = sends.filter((s) => s.success).length;
    const sendsErr = sendsTotal - sendsOk;
    const avg = sendsTotal
      ? Math.round(sends.reduce((acc, s) => acc + s.duration_ms, 0) / sendsTotal)
      : 0;
    const p95 = (() => {
      if (!sendsTotal) return 0;
      const sorted = [...sends].map((s) => s.duration_ms).sort((a, b) => a - b);
      return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
    })();
    const runsTotal = runs.length;
    const runsOk = runs.filter((r) => r.success).length;
    const runsSkipped = runs.filter((r) => r.skipped).length;
    const runsErr = runs.filter((r) => !r.success).length;
    const sentSum = runs.reduce((a, r) => a + (r.sent_count ?? 0), 0);
    return { sendsTotal, sendsOk, sendsErr, avg, p95, runsTotal, runsOk, runsSkipped, runsErr, sentSum };
  }, [runs, sends]);

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="text-base font-semibold">📊 Métricas & Logs (24h)</h3>
          <p className="text-xs text-muted-foreground">
            Execuções do cron e envios para o Telegram com tempo de resposta e contadores.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={load} disabled={loading}>
          {loading ? "Atualizando…" : "↻ Atualizar"}
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Stat label="Cron OK" value={`${summary.runsOk}/${summary.runsTotal}`} tone="ok" />
        <Stat label="Cron erros" value={String(summary.runsErr)} tone={summary.runsErr ? "err" : "muted"} />
        <Stat label="Envios OK" value={`${summary.sendsOk}/${summary.sendsTotal}`} tone="ok" />
        <Stat label="Envios erro" value={String(summary.sendsErr)} tone={summary.sendsErr ? "err" : "muted"} />
        <Stat label="Tempo médio" value={fmtMs(summary.avg)} />
        <Stat label="p95" value={fmtMs(summary.p95)} />
        <Stat label="Skipped" value={String(summary.runsSkipped)} tone="muted" />
        <Stat label="Mensagens enviadas" value={String(summary.sentSum)} tone="ok" />
      </div>

      <Tabs defaultValue="runs">
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="runs">Execuções (cron)</TabsTrigger>
          <TabsTrigger value="sends">Envios</TabsTrigger>
        </TabsList>

        <TabsContent value="runs" className="mt-3">
          <div className="overflow-x-auto rounded-md border border-border/60">
            <table className="w-full text-[11px]">
              <thead className="bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="text-left p-2">Quando</th>
                  <th className="text-left p-2">Modo</th>
                  <th className="text-left p-2">Trigger</th>
                  <th className="text-right p-2">Dur.</th>
                  <th className="text-right p-2">Sent</th>
                  <th className="text-left p-2">Status</th>
                  <th className="text-left p-2">Detalhe</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id} className="border-t border-border/40">
                    <td className="p-2 whitespace-nowrap">{fmtTime(r.started_at)}</td>
                    <td className="p-2 font-mono">{r.mode}</td>
                    <td className="p-2">{r.trigger ?? "—"}</td>
                    <td className="p-2 text-right">{fmtMs(r.duration_ms)}</td>
                    <td className="p-2 text-right">{r.sent_count}</td>
                    <td className="p-2">
                      {r.skipped ? (
                        <Badge variant="outline" className="text-[10px]">skipped</Badge>
                      ) : r.success ? (
                        <Badge className="text-[10px] bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                          ok
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="text-[10px]">erro</Badge>
                      )}
                    </td>
                    <td className="p-2 max-w-[260px] truncate text-muted-foreground">
                      {r.error_message ?? r.skip_reason ?? "—"}
                    </td>
                  </tr>
                ))}
                {runs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-muted-foreground">
                      Sem execuções nas últimas 24h.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="sends" className="mt-3">
          <div className="overflow-x-auto rounded-md border border-border/60">
            <table className="w-full text-[11px]">
              <thead className="bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="text-left p-2">Quando</th>
                  <th className="text-left p-2">Endpoint</th>
                  <th className="text-left p-2">Modo</th>
                  <th className="text-right p-2">Status</th>
                  <th className="text-right p-2">Tent.</th>
                  <th className="text-right p-2">Dur.</th>
                  <th className="text-left p-2">Erro</th>
                </tr>
              </thead>
              <tbody>
                {sends.map((s) => (
                  <tr key={s.id} className="border-t border-border/40">
                    <td className="p-2 whitespace-nowrap">{fmtTime(s.created_at)}</td>
                    <td className="p-2 font-mono">{s.endpoint}</td>
                    <td className="p-2">{s.mode ?? "—"}</td>
                    <td className="p-2 text-right">
                      {s.success ? (
                        <span className="text-emerald-400">{s.status_code ?? "ok"}</span>
                      ) : (
                        <span className="text-rose-400">{s.status_code ?? "fail"}</span>
                      )}
                    </td>
                    <td className="p-2 text-right">{s.attempts}</td>
                    <td className="p-2 text-right">{fmtMs(s.duration_ms)}</td>
                    <td className="p-2 max-w-[260px] truncate text-muted-foreground">
                      {s.error_message ?? "—"}
                    </td>
                  </tr>
                ))}
                {sends.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-muted-foreground">
                      Nenhum envio registrado nas últimas 24h.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}

function Stat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "ok" | "err" | "muted";
}) {
  const toneClass =
    tone === "ok"
      ? "text-emerald-400"
      : tone === "err"
        ? "text-rose-400"
        : tone === "muted"
          ? "text-muted-foreground"
          : "text-foreground";
  return (
    <div className="rounded-md border border-border/60 bg-card/40 p-2">
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={`text-sm font-semibold ${toneClass}`}>{value}</div>
    </div>
  );
}