// ════════════════════════════════════════════════════════════════
// ORACLE-05 · SENTINEL — Drift Detector
// Detecta degradação de acurácia por mercado comparando janelas:
//  - baseline (60d–14d atrás): performance histórica estável
//  - recent (últimos 14d): performance atual
// Se drift > 10pp e amostra suficiente, dispara recalibração.
// ════════════════════════════════════════════════════════════════

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAdminOrService } from "../_shared/internal-auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DRIFT_THRESHOLD_PP = 0.10; // 10 pontos percentuais
const MIN_SAMPLE = 30;
const CRITICAL_ACC = 0.45; // abaixo disto = bloquear o mercado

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
    // 1. Buscar acurácia por mercado em duas janelas
    const { data: rows, error } = await supabase
      .from("prediction_results")
      .select("market_name, was_accurate, calculated_at")
      .gte("calculated_at", new Date(Date.now() - 60 * 86400 * 1000).toISOString())
      .limit(20000);

    if (error) throw error;

    const cutoffRecent = Date.now() - 14 * 86400 * 1000;
    const cutoffBaselineStart = Date.now() - 60 * 86400 * 1000;

    // Agrupar por mercado
    const byMarket = new Map<
      string,
      { recent: { ok: number; total: number }; baseline: { ok: number; total: number } }
    >();

    for (const r of rows ?? []) {
      if (!r.market_name) continue;
      const ts = new Date(r.calculated_at).getTime();
      const bucket = byMarket.get(r.market_name) ?? {
        recent: { ok: 0, total: 0 },
        baseline: { ok: 0, total: 0 },
      };
      if (ts >= cutoffRecent) {
        bucket.recent.total += 1;
        if (r.was_accurate) bucket.recent.ok += 1;
      } else if (ts >= cutoffBaselineStart) {
        bucket.baseline.total += 1;
        if (r.was_accurate) bucket.baseline.ok += 1;
      }
      byMarket.set(r.market_name, bucket);
    }

    const detected: any[] = [];
    const blocked: string[] = [];
    const market_scores: Record<string, number> = {};

    for (const [market, b] of byMarket) {
      if (b.recent.total < MIN_SAMPLE || b.baseline.total < MIN_SAMPLE) {
        market_scores[market] = 0.85; // sem dados — neutro
        continue;
      }
      const recentAcc = b.recent.ok / b.recent.total;
      const baselineAcc = b.baseline.ok / b.baseline.total;
      const drift = recentAcc - baselineAcc; // negativo = degradação

      market_scores[market] = Math.min(1, Math.max(0, recentAcc));

      let action: string | null = null;

      if (recentAcc < CRITICAL_ACC) {
        action = "block_market";
        blocked.push(market);
      } else if (drift <= -DRIFT_THRESHOLD_PP) {
        action = "trigger_recalibrate";
      }

      if (action) {
        detected.push({
          market_key: market,
          accuracy_before: Number(baselineAcc.toFixed(4)),
          accuracy_after: Number(recentAcc.toFixed(4)),
          drift_pct: Number((drift * 100).toFixed(2)),
          sample_size: b.recent.total,
          action_taken: action,
        });

        await supabase.from("market_drift_log").insert({
          market_key: market,
          accuracy_before: baselineAcc,
          accuracy_after: recentAcc,
          drift_pct: drift * 100,
          sample_size: b.recent.total,
          action_taken: action,
        });
      }
    }

    // 2. Salvar output do Sentinel para o Maestro consumir
    await supabase.rpc("log_agent_run", {
      p_agent_id: "sentinel",
      p_match_id: null,
      p_output: { blocked_markets: blocked, market_scores, detected },
      p_confidence: detected.length === 0 ? 0.95 : 0.7,
      p_success: true,
    });

    // 3. Se houver drift dispará recalibração (fire-and-forget)
    if (detected.some((d) => d.action_taken === "trigger_recalibrate")) {
      supabase.functions
        .invoke("agent-recalibrate", {
          body: { triggered_by: "drift_detector", markets: detected.map((d) => d.market_key) },
        })
        .catch((e) => console.error("[DRIFT] recalibrate trigger failed:", e));
    }

    return new Response(
      JSON.stringify({
        success: true,
        markets_analyzed: byMarket.size,
        drift_detected: detected.length,
        blocked,
        detected,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[AGENT-DRIFT-DETECTOR] error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "unknown" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});