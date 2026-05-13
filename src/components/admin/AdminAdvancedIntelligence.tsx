import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { TargetIcon, TrophyIcon, ZapIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

type AdvancedMetric = {
  key: string;
  label: string;
  value: number;
  format?: "percent" | "score" | "ev";
  description: string;
  highlight?: boolean;
};

const METRIC_DEFS: Record<string, Omit<AdvancedMetric, "value">> = {
  performance_index: {
    key: "performance_index",
    label: "Performance Index",
    format: "score",
    description: "Métrica principal: combina acurácia recomendada, EV, confiança e risco",
    highlight: true,
  },
  accuracy_recommended: {
    key: "accuracy_recommended",
    label: "Acurácia Recomendada",
    format: "percent",
    description: "Acurácia apenas dos palpites com qualidade ≥ 70 e EV positivo",
  },
  accuracy_premium: {
    key: "accuracy_premium",
    label: "Acurácia Premium",
    format: "percent",
    description: "Acurácia dos palpites premium e elite_value",
  },
  accuracy_elite: {
    key: "accuracy_elite",
    label: "Acurácia Elite Value",
    format: "percent",
    description: "Apenas palpites com EV > 10% e perf_score ≥ 75",
  },
  accuracy_total: {
    key: "accuracy_total",
    label: "Acurácia Bruta (todas)",
    format: "percent",
    description: "Inclui exploratórias — não usar como métrica pública",
  },
  average_expected_value: {
    key: "average_expected_value",
    label: "EV Médio",
    format: "ev",
    description: "Valor esperado médio dos palpites recomendados+ (últimos 30d)",
  },
  consistency_score: {
    key: "consistency_score",
    label: "Consistência",
    format: "score",
    description: "Estabilidade da acurácia diária ao longo de 30 dias",
  },
};

type CategoryCount = { category: string; count: number };

const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  exploratory: { label: "Exploratórias", color: "bg-muted text-muted-foreground" },
  recommended: { label: "Recomendadas", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  premium: { label: "Premium", color: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
  elite_value: { label: "Elite Value", color: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
};

export const AdminAdvancedIntelligence = () => {
  const [metrics, setMetrics] = useState<AdvancedMetric[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [backfilling, setBackfilling] = useState(false);
  const [backfillRemaining, setBackfillRemaining] = useState<number | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [{ data: metricRows }, { data: catRows }] = await Promise.all([
        supabase
          .from("accuracy_metrics")
          .select("metric_key, accuracy_rate")
          .eq("metric_type", "advanced"),
        supabase
          .from("predictions")
          .select("category")
          .eq("is_filtered_out", false),
      ]);

      const built: AdvancedMetric[] = (metricRows || [])
        .map((row: any) => {
          const def = METRIC_DEFS[row.metric_key];
          if (!def) return null;
          return { ...def, value: Number(row.accuracy_rate) || 0 };
        })
        .filter(Boolean) as AdvancedMetric[];

      // Ordenar: highlight primeiro, depois acurácias por categoria, depois auxiliares
      built.sort((a, b) => {
        if (a.highlight && !b.highlight) return -1;
        if (!a.highlight && b.highlight) return 1;
        return 0;
      });

      setMetrics(built);

      const counts = (catRows || []).reduce((acc: Record<string, number>, r: any) => {
        const cat = r.category || "exploratory";
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
      }, {});

      setCategoryStats(
        ["elite_value", "premium", "recommended", "exploratory"].map((c) => ({
          category: c,
          count: counts[c] || 0,
        }))
      );
    } catch (e) {
      console.error("[AdminAdvancedIntelligence] erro:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const { data, error } = await supabase.rpc("recalculate_advanced_metrics");
      if (error) throw error;
      toast.success("Métricas recalculadas", {
        description: `Performance Index: ${(data as any)?.performance_index ?? "—"}`,
      });
      await loadData();
    } catch (e: any) {
      toast.error("Erro ao recalcular", { description: e.message });
    } finally {
      setRecalculating(false);
    }
  };

  const handleBackfill = async () => {
    setBackfilling(true);
    try {
      const { data, error } = await supabase.rpc("backfill_legacy_predictions", {
        p_batch_size: 5000,
      });
      if (error) throw error;
      const result = data as any;
      setBackfillRemaining(result?.remaining ?? null);
      toast.success(`Lote processado: ${result?.processed} predições`, {
        description:
          result?.remaining > 0
            ? `${result.remaining.toLocaleString()} restantes — clique novamente para próximo lote`
            : "Backfill completo!",
      });
      await loadData();
    } catch (e: any) {
      toast.error("Erro no backfill", { description: e.message });
    } finally {
      setBackfilling(false);
    }
  };

  const formatValue = (m: AdvancedMetric): string => {
    if (m.format === "percent" || m.format === "score") return `${m.value.toFixed(1)}%`;
    if (m.format === "ev") return `${(m.value).toFixed(2)}%`;
    return String(m.value);
  };

  const getValueColor = (m: AdvancedMetric): string => {
    if (m.format === "ev") {
      return m.value > 0 ? "text-green-500" : m.value < 0 ? "text-red-500" : "text-muted-foreground";
    }
    if (m.value >= 75) return "text-green-500";
    if (m.value >= 60) return "text-yellow-500";
    if (m.value >= 40) return "text-orange-500";
    return "text-red-500";
  };

  return (
    <div className="space-y-6 mb-8">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent border-primary/20">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-lg bg-primary/10">
              <ZapIcon size={24} className="text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                Inteligência Avançada v2.0
                <Badge variant="outline" className="text-xs">Sistema de Decisão</Badge>
              </h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                Sistema baseado em valor estatístico e qualidade da decisão — não em quantidade
                de acertos. A métrica principal é o <strong>Performance Index</strong>, não a
                acurácia bruta.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRecalculate}
              disabled={recalculating}
            >
              {recalculating ? "Recalculando…" : "Recalcular métricas"}
            </Button>
            <Button size="sm" onClick={handleBackfill} disabled={backfilling}>
              {backfilling ? "Processando…" : "Backfill (5k)"}
            </Button>
          </div>
        </div>
        {backfillRemaining !== null && backfillRemaining > 0 && (
          <div className="mt-4 p-3 rounded bg-amber-500/10 border border-amber-500/20 text-sm">
            ⚠️ Ainda {backfillRemaining.toLocaleString()} predições antigas para classificar.
            Clique em "Backfill (5k)" novamente para processar o próximo lote.
          </div>
        )}
      </Card>

      {/* Métricas */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : metrics.length === 0 ? (
        <Card className="p-8 text-center">
          <TargetIcon size={48} className="mx-auto mb-4 opacity-50" />
          <p className="font-medium">Nenhuma métrica avançada calculada ainda</p>
          <p className="text-sm text-muted-foreground mt-1">
            Clique em "Recalcular métricas" para gerar a primeira análise.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metrics.map((m) => (
            <Card
              key={m.key}
              className={cn(
                "p-4 transition-all",
                m.highlight && "ring-2 ring-primary/30 bg-gradient-to-br from-primary/10 to-transparent"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                  {m.label}
                </span>
                {m.highlight && <TrophyIcon size={14} className="text-primary" />}
              </div>
              <div className={cn("text-3xl font-bold", getValueColor(m))}>
                {formatValue(m)}
              </div>
              <p className="text-xs text-muted-foreground mt-2 leading-snug">{m.description}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Distribuição por categoria */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <TargetIcon size={18} />
          Distribuição de Predições por Categoria
        </h3>
        {loading ? (
          <Skeleton className="h-20" />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {categoryStats.map((c) => {
              const meta = CATEGORY_LABELS[c.category];
              const total = categoryStats.reduce((s, x) => s + x.count, 0);
              const pct = total > 0 ? (c.count / total) * 100 : 0;
              return (
                <div
                  key={c.category}
                  className="p-4 rounded-lg border border-border bg-card"
                >
                  <Badge variant="outline" className={cn("mb-2", meta?.color)}>
                    {meta?.label || c.category}
                  </Badge>
                  <div className="text-2xl font-bold">{c.count.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">{pct.toFixed(1)}% do total</div>
                </div>
              );
            })}
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-4">
          🧠 Apenas <strong>recomendadas</strong>, <strong>premium</strong> e <strong>elite_value</strong>
          {" "}são exibidas aos usuários. Exploratórias ficam no banco para aprendizado.
        </p>
      </Card>
    </div>
  );
};

export default AdminAdvancedIntelligence;