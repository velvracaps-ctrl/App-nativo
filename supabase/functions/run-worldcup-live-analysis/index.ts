// Análise ao vivo do Modo Copa 2026 — chama agentes de live (momentum, fadiga, eventos) em sequência rápida.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { match_id, match_context } = await req.json();
    const liveSlugs = ["momentum", "fadiga", "energia", "eventos", "narrativa"];
    const { data, error } = await supabase.functions.invoke("run-worldcup-agents", {
      body: { match_id, match_context, agent_slugs: liveSlugs },
    });
    if (error) throw error;
    return new Response(JSON.stringify({ success: true, data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});