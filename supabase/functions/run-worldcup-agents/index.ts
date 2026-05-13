// Modo Copa 2026 — Orquestrador dos 15 agentes especializados.
// Executa agentes ativos em wc2026_agents para um match_id (Copa 2026 apenas).
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function runAgent(agent: any, ctx: any): Promise<{
  output: any;
  confidence: number;
  insight: string;
  durationMs: number;
  error?: string;
}> {
  const start = Date.now();
  const system =
    agent.system_prompt ||
    `Você é o ${agent.name} (${agent.role}). Analise APENAS o jogo da Copa do Mundo 2026 fornecido. ` +
      `Não use linguagem de apostas. Foque em inteligência esportiva. ` +
      `Responda em JSON com { "insight": string, "confidence": number (0-1), "signals": object }.`;
  const user = `Contexto do jogo Copa 2026:\n${JSON.stringify(ctx, null, 2)}`;

  try {
    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: agent.model || "google/gemini-2.5-pro",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!r.ok) {
      const t = await r.text();
      return {
        output: {},
        confidence: 0,
        insight: "",
        durationMs: Date.now() - start,
        error: `gateway ${r.status}: ${t.slice(0, 200)}`,
      };
    }
    const data = await r.json();
    const content = data?.choices?.[0]?.message?.content || "{}";
    let parsed: any = {};
    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = { insight: content };
    }
    return {
      output: parsed,
      confidence: Number(parsed.confidence ?? 0.6),
      insight: parsed.insight || "",
      durationMs: Date.now() - start,
    };
  } catch (e) {
    return {
      output: {},
      confidence: 0,
      insight: "",
      durationMs: Date.now() - start,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { match_id, match_context, agent_slugs } = await req.json();
    if (!match_context) {
      return new Response(
        JSON.stringify({ error: "match_context é obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let query = supabase.from("wc2026_agents").select("*").eq("is_active", true);
    if (agent_slugs && Array.isArray(agent_slugs) && agent_slugs.length) {
      query = query.in("slug", agent_slugs);
    }
    const { data: agents, error } = await query;
    if (error) throw error;

    const results: any[] = [];
    for (const agent of agents || []) {
      const r = await runAgent(agent, match_context);

      const { data: inserted } = await supabase
        .from("wc2026_agent_outputs")
        .insert({
          agent_slug: agent.slug,
          match_id: match_id || null,
          external_match_id: match_context?.external_id ?? null,
          output: r.output,
          confidence: r.confidence,
          insight: r.insight,
          duration_ms: r.durationMs,
        })
        .select("id")
        .single();

      await supabase.from("wc2026_agent_logs").insert({
        agent_slug: agent.slug,
        match_id: match_id || null,
        level: r.error ? "error" : "info",
        message: r.error ? "agent failed" : "agent ok",
        duration_ms: r.durationMs,
        success: !r.error,
        error: r.error || null,
        meta: { output_id: inserted?.id },
      });

      await supabase
        .from("wc2026_agents")
        .update({ total_runs: (agent.total_runs || 0) + 1 })
        .eq("id", agent.id);

      results.push({
        agent: agent.slug,
        name: agent.name,
        confidence: r.confidence,
        insight: r.insight,
        error: r.error,
      });
    }

    return new Response(
      JSON.stringify({ success: true, ran: results.length, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : String(e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});