// Registra um pulso de momentum ao vivo (chamado periodicamente durante jogos da Copa).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { match_id, minute, momentum_home, momentum_away, pressure_index, energy_level, narrative, payload } = await req.json();
    if (!match_id) throw new Error("match_id obrigatório");
    const { data, error } = await supabase.from("wc2026_live_momentum").insert({
      match_id, minute, momentum_home, momentum_away, pressure_index, energy_level, narrative, payload: payload || {},
    }).select("id").single();
    if (error) throw error;
    return new Response(JSON.stringify({ success: true, id: data.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});