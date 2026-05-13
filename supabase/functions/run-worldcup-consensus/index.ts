// IA central exclusiva do Modo Copa 2026 — calcula consenso entre os agentes.
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { match_id, match_context } = await req.json();
    if (!match_id) {
      return new Response(JSON.stringify({ error: "match_id obrigatório" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: outputs } = await supabase
      .from("wc2026_agent_outputs")
      .select("agent_slug, output, confidence, insight, created_at")
      .eq("match_id", match_id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (!outputs?.length) {
      return new Response(JSON.stringify({ error: "sem outputs" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const avgConfidence =
      outputs.reduce((s, o) => s + (Number(o.confidence) || 0), 0) / outputs.length;

    const system =
      "Você é a IA Central de Consenso da Copa 2026. Receba opiniões de múltiplos agentes especialistas, identifique divergências, e gere um resumo humano final. Não use linguagem de apostas. Responda em JSON: { human_summary: string, final_score: number(0-100), confidence: number(0-1), divergences: string[], key_signals: string[] }.";
    const user = JSON.stringify({ match_context, agents: outputs });

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
      }),
    });
    if (!r.ok) {
      const t = await r.text();
      throw new Error(`gateway ${r.status}: ${t.slice(0, 200)}`);
    }
    const data = await r.json();
    let parsed: any = {};
    try { parsed = JSON.parse(data.choices[0].message.content); } catch { parsed = {}; }

    const finalScore = Number(parsed.final_score ?? 50);
    const confidence = Number(parsed.confidence ?? avgConfidence ?? 0.5);

    const { data: inserted } = await supabase
      .from("wc2026_consensus_engine")
      .insert({
        match_id,
        agents_used: outputs.map((o) => o.agent_slug),
        divergences: parsed.divergences || [],
        final_score: finalScore,
        confidence,
        human_summary: parsed.human_summary || "",
        payload: parsed,
      })
      .select("id")
      .single();

    await supabase.from("wc2026_match_analysis").upsert({
      match_id,
      summary: parsed.human_summary || "",
      highlights: parsed.key_signals || [],
      final_confidence: confidence,
      generated_by: { agents: outputs.length, consensus_id: inserted?.id },
    });

    return new Response(
      JSON.stringify({ success: true, consensus: parsed, id: inserted?.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});