// Snapshot diário/semanal de performance dos agentes.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { period = "daily" } = await req.json().catch(() => ({}));
    const since = new Date();
    if (period === "weekly") since.setDate(since.getDate() - 7);
    else since.setDate(since.getDate() - 1);

    const { data: outputs } = await supabase
      .from("wc2026_agent_outputs")
      .select("agent_slug, was_accurate, confidence")
      .gte("created_at", since.toISOString());

    const byAgent: Record<string, { total: number; hits: number; misses: number; conf: number[] }> = {};
    for (const o of outputs || []) {
      const a = (byAgent[o.agent_slug] ||= { total: 0, hits: 0, misses: 0, conf: [] });
      a.total++;
      if (o.was_accurate === true) a.hits++;
      else if (o.was_accurate === false) a.misses++;
      if (o.confidence != null) a.conf.push(Number(o.confidence));
    }

    const rows = Object.entries(byAgent).map(([slug, v]) => ({
      agent_slug: slug,
      period,
      period_start: since.toISOString(),
      total_runs: v.total,
      hits: v.hits,
      misses: v.misses,
      accuracy: v.total ? v.hits / Math.max(1, v.hits + v.misses) : null,
      avg_confidence: v.conf.length ? v.conf.reduce((s, x) => s + x, 0) / v.conf.length : null,
      impact_score: (v.hits - v.misses) + (v.conf.length ? v.conf.reduce((s, x) => s + x, 0) / v.conf.length : 0),
    }));

    if (rows.length) await supabase.from("wc2026_ai_performance").insert(rows);

    return new Response(JSON.stringify({ success: true, snapshots: rows.length, period }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});