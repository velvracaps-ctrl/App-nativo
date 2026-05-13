// Valida outputs dos agentes contra o resultado real (acerto/erro) e atualiza score.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { match_id, actual_result } = await req.json();
    if (!match_id) throw new Error("match_id obrigatório");

    const { data: outputs } = await supabase
      .from("wc2026_agent_outputs")
      .select("id, agent_slug, output, confidence")
      .eq("match_id", match_id)
      .is("validated_at", null);

    let hits = 0, misses = 0;
    for (const o of outputs || []) {
      // heurística simples: confidence >= 0.6 implica que o agente foi assertivo
      // se actual_result.outcome bate com o signal, conta acerto
      const predicted = (o.output as any)?.signals?.outcome || (o.output as any)?.outcome;
      const correct = predicted && actual_result?.outcome && predicted === actual_result.outcome;
      const was_accurate = !!correct;
      if (was_accurate) hits++; else misses++;
      await supabase
        .from("wc2026_agent_outputs")
        .update({ was_accurate, validated_at: new Date().toISOString() })
        .eq("id", o.id);
      await supabase.rpc("increment_wc2026_agent_score", {
        p_slug: o.agent_slug,
        p_hit: was_accurate,
      }).catch(() => {});
    }
    return new Response(JSON.stringify({ success: true, hits, misses }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});