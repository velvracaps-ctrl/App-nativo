// Constrói/atualiza perfil de uso do laboratório de IA da Copa para um usuário.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { user_id } = await req.json();
    if (!user_id) throw new Error("user_id obrigatório");

    const [behavior, engagement] = await Promise.all([
      supabase.from("wc2026_user_behavior").select("event_type, agent_slug").eq("user_id", user_id).limit(500),
      supabase.from("wc2026_user_engagement").select("duration_seconds, agents_viewed").eq("user_id", user_id).limit(100),
    ]);

    const events = behavior.data || [];
    const sessions = engagement.data || [];
    const totalSeconds = sessions.reduce((s, x) => s + (x.duration_seconds || 0), 0);
    const agentFreq: Record<string, number> = {};
    for (const e of events) if (e.agent_slug) agentFreq[e.agent_slug] = (agentFreq[e.agent_slug] || 0) + 1;
    const topAgents = Object.entries(agentFreq).sort((a, b) => b[1] - a[1]).slice(0, 5);

    return new Response(JSON.stringify({
      success: true,
      user_id,
      total_events: events.length,
      total_sessions: sessions.length,
      total_seconds: totalSeconds,
      top_agents: topAgents.map(([slug, count]) => ({ slug, count })),
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});