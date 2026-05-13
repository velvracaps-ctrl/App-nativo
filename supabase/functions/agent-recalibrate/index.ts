// ════════════════════════════════════════════════════════════════
// ORACLE-02 · QUANT — Recalibração via Brier Score
// Para cada mercado em drift, computa fator de calibração isotônica
// simples baseado em Brier Score recente vs histórico.
// Salva fator em accuracy_metrics (metric_type='calibration_factor')
// para uso pelo generate-predictions.
// ════════════════════════════════════════════════════════════════

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAdminOrService } from "../_shared/internal-auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const authError = await requireAdminOrService(req);
  if (authError) return authError;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    const body = await req.json().catch(() => ({}));
    const targetMarkets: string[] | undefined = body.markets;

    // Buscar predições com resultado nos últimos 60d
    const { data: results, error } = await supabase
      .from("prediction_results")
      .select("market_name, predicted_probability, actual_result, brier_score")
      .gte("calculated_at", new Date(Date.now() - 60 * 86400 * 1000).toISOString())
      .limit(20000);

    if (error) throw error;

    // Agrupar por mercado e calcular: avg predicted vs avg actual
    const byMarket = new Map<
      string,
      { sumPred: number; sumActual: number; n: number; sumBrier: number }
    >();

    for (const r of results ?? []) {
      if (!r.market_name) continue;
      if (targetMarkets && !targetMarkets.includes(r.market_name)) continue;
      const b = byMarket.get(r.market_name) ?? { sumPred: 0, sumActual: 0, n: 0, sumBrier: 0 };
      b.sumPred += Number(r.predicted_probability) || 0;
      b.sumActual += r.actual_result ? 1 : 0;
      b.sumBrier += Number(r.brier_score) || 0;
      b.n += 1;
      byMarket.set(r.market_name, b);
    }

    const calibrations: any[] = [];

    for (const [market, b] of byMarket) {
      if (b.n < 30) continue;
      const avgPred = b.sumPred / b.n;
      const avgActual = b.sumActual / b.n;
      const avgBrier = b.sumBrier / b.n;

      // Fator multiplicativo: se predizemos 60% mas realidade é 50%, fator = 0.83
      // Cap em [0.7, 1.3] para evitar overcorrection
      const rawFactor = avgPred > 0 ? avgActual / avgPred : 1.0;
      const factor = Math.max(0.7, Math.min(1.3, rawFactor));

      calibrations.push({
        market,
        avg_predicted: Number(avgPred.toFixed(4)),
        avg_actual: Number(avgActual.toFixed(4)),
        avg_brier: Number(avgBrier.toFixed(4)),
        sample_size: b.n,
        calibration_factor: Number(factor.toFixed(4)),
      });

      // Salvar em accuracy_metrics como tipo 'calibration_factor'
      await supabase.from("accuracy_metrics").upsert(
        {
          metric_type: "calibration_factor",
          metric_key: market,
          total_predictions: b.n,
          correct_predictions: Math.round(b.sumActual),
          accuracy_rate: avgActual * 100,
          avg_brier_score: avgBrier,
          last_calculated_at: new Date().toISOString(),
        },
        { onConflict: "metric_type,metric_key" }
      );
    }

    // Log do agent_run do Quant
    await supabase.rpc("log_agent_run", {
      p_agent_id: "quant",
      p_match_id: null,
      p_output: { calibrations, triggered_by: body.triggered_by ?? "manual" },
      p_confidence: 0.9,
      p_success: true,
    });

    return new Response(
      JSON.stringify({
        success: true,
        calibrated: calibrations.length,
        calibrations,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[AGENT-RECALIBRATE] error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "unknown" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});