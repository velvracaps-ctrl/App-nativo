import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Cron executor: dispara presets ativos cujo next_run_at já passou
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

  try {
    const nowIso = new Date().toISOString();
    const { data: due } = await supabase
      .from("telegram_mix_presets")
      .select("id, name, schedule_cron, next_run_at")
      .eq("is_active", true)
      .not("next_run_at", "is", null)
      .lte("next_run_at", nowIso)
      .limit(10);

    const dispatched: any[] = [];
    for (const p of (due ?? []) as any[]) {
      try {
        const { data, error } = await supabase.functions.invoke("telegram-auto-broadcast", {
          body: { mode: "mix_analysis", preset_id: p.id },
        });
        if (error) throw error;
        dispatched.push({ preset_id: p.id, name: p.name, sent: data?.sent ?? 0 });

        // Reagenda: cron simples (+24h se schedule_cron presente, senão desativa next_run_at)
        const next = p.schedule_cron
          ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
          : null;
        await supabase
          .from("telegram_mix_presets")
          .update({ last_run_at: nowIso, next_run_at: next })
          .eq("id", p.id);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.error(`[dispatcher] preset ${p.id} falhou:`, msg);
        dispatched.push({ preset_id: p.id, error: msg });
      }
    }

    return new Response(JSON.stringify({ checked: due?.length ?? 0, dispatched }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});