// Gera alertas especiais da Copa (sem linguagem de aposta).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const ALLOWED_TYPES = ["pre_match", "live", "post_match", "pressure", "emotional_risk", "weather", "momentum", "narrative", "upset"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { match_id, type, message, meta } = await req.json();
    if (!match_id || !type) throw new Error("match_id e type obrigatórios");
    if (!ALLOWED_TYPES.includes(type)) throw new Error("type inválido");
    // Reaproveita wc2026_agent_logs como canal de telemetria de alertas
    await supabase.from("wc2026_agent_logs").insert({
      agent_slug: "alerts",
      match_id,
      level: "alert",
      message: message || type,
      meta: { alert_type: type, ...(meta || {}) },
      success: true,
    });
    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});