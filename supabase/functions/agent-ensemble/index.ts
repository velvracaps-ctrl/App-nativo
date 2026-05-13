// ════════════════════════════════════════════════════════════════
// ORACLE-06 · MAESTRO — Ensemble ponderado dos agentes
// Combina outputs de Quant (estatística) + Tactician (contexto) +
// Sentinel (QA gate). Pesos dinâmicos via get_agent_weights().
// Publica predição final com intervalo de confiança 95%.
// ════════════════════════════════════════════════════════════════

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAdminOrService } from "../_shared/internal-auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

// Bootstrap CI 95% — aproximação Wilson para proporções
function wilsonCI(p: number, n: number): { lower: number; upper: number } {
  if (n <= 0) return { lower: Math.max(0, p - 0.15), upper: Math.min(1, p + 0.15) };
  const z = 1.96;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return {
    lower: clamp(center - margin, 0, 1),
    upper: clamp(center + margin, 0, 1),
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const authError = await requireAdminOrService(req);
  if (authError) return authError;

  const startedAt = Date.now();
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    const body = await req.json().catch(() => ({}));
    const matchId: string | undefined = body.match_id;
    const batchLimit: number = Math.min(Number(body.limit) || 30, 100);

    // Pesos dinâmicos baseados em performance recente
    const { data: weightsData } = await supabase.rpc("get_agent_weights");
    const weights = (weightsData as Record<string, number>) ?? {
      quant: 0.55,
      tactician: 0.30,
      sentinel: 0.15,
    };

    // Determinar partidas a processar
    let matchIds: string[] = [];
    if (matchId) {
      matchIds = [matchId];
    } else {
      // Próximas 36h, ainda não processadas hoje
      const now = new Date().toISOString();
      const horizon = new Date(Date.now() + 36 * 3600 * 1000).toISOString();
      const { data: upcoming } = await supabase
        .from("matches")
        .select("id")
        .gte("match_date", now)
        .lte("match_date", horizon)
        .neq("status", "finished")
        .order("match_date", { ascending: true })
        .limit(batchLimit);
      matchIds = (upcoming ?? []).map((m: any) => m.id);
    }

    let processed = 0;
    let published = 0;
    const errors: string[] = [];

    for (const mid of matchIds) {
      try {
        // 1. Buscar predições atuais do match (output do Quant)
        const { data: predictions } = await supabase
          .from("predictions")
          .select("*")
          .eq("match_id", mid);

        if (!predictions || predictions.length === 0) continue;

        // 2. Buscar runs recentes dos agentes para esta partida
        const { data: runs } = await supabase
          .from("agent_runs")
          .select("*")
          .eq("match_id", mid)
          .order("created_at", { ascending: false })
          .limit(20);

        const tacticianRun = runs?.find((r: any) => r.agent_id === "tactician" && r.success);
        const sentinelRun = runs?.find((r: any) => r.agent_id === "sentinel" && r.success);

        // 3. Para cada predição (mercado), aplicar ensemble
        for (const p of predictions) {
          const quantProb = Number(p.probability) || 0;
          if (quantProb <= 0) continue;

          // Tactician: ajuste contextual no formato { market_name -> delta }
          const tacticAdj = tacticianRun?.output_json?.adjustments?.[p.market_name];
          const tacticDelta = typeof tacticAdj === "number" ? tacticAdj : 0;

          // Sentinel: bloqueia se score baixo / mercado degradado
          const sentinelMarkets = sentinelRun?.output_json?.blocked_markets ?? [];
          const sentinelScore = sentinelRun?.output_json?.market_scores?.[p.market_name] ?? 0.85;
          const isBlocked = sentinelMarkets.includes(p.market_name) || sentinelScore < 0.5;

          // ⚠️ IMPORTANTE: o Maestro é uma VOZ CONSULTIVA.
          // A decisão final é do Painel de Especialistas (expert-panel-analysis).
          // Aqui apenas REGISTRAMOS o ensemble — não bloqueamos nem sobrescrevemos.

          // Ensemble ponderado:
          // final = quant * w_quant + (quant + tacticDelta) * w_tactician + quant * sentinelScore * w_sentinel
          const tacticContribution = clamp(quantProb + tacticDelta, 0.05, 0.95);
          const sentinelContribution = clamp(quantProb * sentinelScore, 0.05, 0.95);

          const finalProb = clamp(
            quantProb * weights.quant +
              tacticContribution * weights.tactician +
              sentinelContribution * weights.sentinel,
            0.10,
            0.92
          );

          // Sample size: predições históricas similares
          const sampleSize = 50; // baseline; refina conforme histórico cresce
          const ci = wilsonCI(finalProb, sampleSize);

          // Confiança do consenso
          let consensusConfidence: "alta" | "média" | "baixa" = "média";
          const ciWidth = ci.upper - ci.lower;
          if (ciWidth < 0.10 && finalProb > 0.65) consensusConfidence = "alta";
          else if (ciWidth > 0.20) consensusConfidence = "baixa";

          // 4. Anexar a voz do Maestro em analysis_layers (sem alterar probabilidade)
          await supabase
            .from("predictions")
            .update({
              analysis_layers: {
                ...(p.analysis_layers ?? {}),
                oracle_ensemble_voice: {
                  maestro_probability: finalProb,
                  quant: quantProb,
                  tactic_delta: tacticDelta,
                  sentinel_score: sentinelScore,
                  weights,
                  ci_lower: ci.lower,
                  ci_upper: ci.upper,
                  is_blocked_by_sentinel: isBlocked,
                  note: "Voz consultiva — decisão final pertence ao Painel de Especialistas",
                },
              },
            })
            .eq("id", p.id);

          // 5. Salvar ensemble para auditoria
          await supabase.from("prediction_ensemble").insert({
            match_id: mid,
            prediction_id: p.id,
            market_name: p.market_name,
            weights,
            agent_outputs: {
              quant: quantProb,
              tactic_delta: tacticDelta,
              sentinel_score: sentinelScore,
            },
            final_probability: finalProb,
            ci_lower: ci.lower,
            ci_upper: ci.upper,
            sentinel_score: sentinelScore,
            consensus_confidence: consensusConfidence,
          });

          published++;
        }

        // Log do agent_run do Maestro
        await supabase.rpc("log_agent_run", {
          p_agent_id: "maestro",
          p_match_id: mid,
          p_output: { weights, predictions_count: predictions.length },
          p_confidence: weights.based_on_acc ?? null,
          p_duration_ms: Date.now() - startedAt,
          p_success: true,
        });

        processed++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`match ${mid}: ${msg}`);
        await supabase.rpc("log_agent_run", {
          p_agent_id: "maestro",
          p_match_id: mid,
          p_output: {},
          p_success: false,
          p_error: msg,
        });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        processed,
        published,
        weights,
        errors: errors.slice(0, 10),
        duration_ms: Date.now() - startedAt,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[AGENT-ENSEMBLE] error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "unknown" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});