// Snapshot de odds para jogos upcoming/live.
// Para cada predição ativa, grava o par (odds, probability) em `odds_history`,
// criando a série temporal que alimenta OddsSteamAlerts e ConfidenceTimeline.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  const t0 = Date.now();
  console.log("[SNAPSHOT-ODDS] Iniciando snapshot de odds...");

  try {
    // Predições "vigiadas": jogos nas próximas 36h ou ao vivo, prob >= 0.5,
    // odds válidas. Limita para evitar inflar a tabela odds_history.
    const now = new Date();
    const horizon = new Date(now.getTime() + 36 * 60 * 60 * 1000).toISOString();
    const { data: rows, error } = await supabase
      .from("predictions")
      .select(
        "id, odds, probability, match_id, matches!inner(status, match_date)"
      )
      .in("matches.status", ["upcoming", "live"])
      .lte("matches.match_date", horizon)
      .not("odds", "is", null)
      .gt("odds", 1)
      .gte("probability", 0.5)
      .order("probability", { ascending: false })
      .limit(2000);

    if (error) throw error;

    const list = (rows || []) as any[];
    console.log(`[SNAPSHOT-ODDS] ${list.length} predições ativas`);

    if (list.length === 0) {
      return new Response(
        JSON.stringify({ success: true, inserted: 0, duration_ms: Date.now() - t0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const now = new Date().toISOString();
    const records = list.map((p) => ({
      prediction_id: p.id,
      odds: p.odds,
      probability: p.probability,
      recorded_at: now,
    }));

    // Inserir em chunks para evitar payload gigante
    const CHUNK = 500;
    let inserted = 0;
    let failed = 0;
    for (let i = 0; i < records.length; i += CHUNK) {
      const slice = records.slice(i, i + CHUNK);
      const { error: insErr } = await supabase.from("odds_history").insert(slice);
      if (insErr) {
        failed += slice.length;
        console.error("[SNAPSHOT-ODDS] erro insert chunk:", insErr.message);
      } else {
        inserted += slice.length;
      }
    }

    console.log(
      `[SNAPSHOT-ODDS] ✅ Inserted ${inserted} | failed ${failed} | ${Date.now() - t0}ms`
    );

    return new Response(
      JSON.stringify({
        success: true,
        inserted,
        failed,
        duration_ms: Date.now() - t0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("[SNAPSHOT-ODDS] erro fatal:", err);
    return new Response(
      JSON.stringify({ success: false, error: String(err) }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});