import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Valida broadcasts pendentes verificando prediction_results
// Calcula picks_won/lost, ROI e status (green/red/partial)
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

  try {
    const { data: pending } = await supabase
      .from("telegram_mix_broadcasts")
      .select("id, picks, total_picks")
      .eq("result_status", "pending")
      .order("sent_at", { ascending: true })
      .limit(50);

    if (!pending || pending.length === 0) {
      return new Response(JSON.stringify({ processed: 0, message: "no pending broadcasts" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let processed = 0;
    const updates: any[] = [];

    for (const b of pending as any[]) {
      const picks = (b.picks ?? []) as any[];
      if (picks.length === 0) continue;

      // Buscar prediction_results de cada pick
      const predIds = picks.map((p) => p.prediction_id).filter(Boolean);
      if (predIds.length === 0) continue;

      const { data: results } = await supabase
        .from("prediction_results")
        .select("prediction_id, was_accurate")
        .in("prediction_id", predIds);

      const resultMap = new Map<string, boolean>();
      for (const r of (results ?? []) as any[]) {
        resultMap.set(r.prediction_id, !!r.was_accurate);
      }

      let won = 0;
      let lost = 0;
      let pendingCount = 0;
      let profit = 0; // stake 1u por pick
      const stake = 1;

      for (const p of picks) {
        const acc = resultMap.get(p.prediction_id);
        if (acc === undefined) {
          pendingCount++;
        } else if (acc === true) {
          won++;
          const odd = Number(p.odds ?? 0);
          profit += odd > 1 ? stake * (odd - 1) : stake * 0.9; // fallback ~1.9
        } else {
          lost++;
          profit -= stake;
        }
      }

      // Status final só quando todos validados
      let status = "pending";
      let roiPct: number | null = null;
      let validatedAt: string | null = null;
      if (pendingCount === 0) {
        const totalStake = picks.length * stake;
        roiPct = totalStake > 0 ? (profit / totalStake) * 100 : 0;
        validatedAt = new Date().toISOString();
        if (won === picks.length) status = "green";
        else if (lost === picks.length) status = "red";
        else status = "partial";
      }

      updates.push({
        id: b.id,
        picks_won: won,
        picks_lost: lost,
        picks_pending: pendingCount,
        roi_pct: roiPct,
        result_status: status,
        validated_at: validatedAt,
      });
      processed++;
    }

    // Aplicar updates
    for (const u of updates) {
      const { id, ...patch } = u;
      await supabase.from("telegram_mix_broadcasts").update(patch).eq("id", id);
    }

    return new Response(JSON.stringify({ processed, updates: updates.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown";
    console.error("[telegram-mix-validate]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});