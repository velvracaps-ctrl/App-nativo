// Mede o impacto de cada agente no consenso (quanto o seu output muda o resultado final)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const since = new Date(Date.now() - 30 * 86400000).toISOString();

    const { data: rows } = await sb
      .from('wc2026_prediction_accuracy')
      .select('agent_id, was_accurate, brier_score, context_key, match_id')
      .gte('calculated_at', since);

    const byAgent = new Map<string, any[]>();
    for (const r of rows || []) {
      if (!byAgent.has(r.agent_id)) byAgent.set(r.agent_id, []);
      byAgent.get(r.agent_id)!.push(r);
    }

    const results: any[] = [];
    for (const [agent_id, arr] of byAgent) {
      const total = arr.length;
      const hits = arr.filter((x) => x.was_accurate === true).length;
      const hit = total ? hits / total : 0.5;
      const brier = arr.reduce((a, b) => a + (b.brier_score ?? 0.25), 0) / Math.max(1, total);
      // Impact: combina hit rate e inverso de brier
      const impact = Math.max(0, Math.min(1, hit * 0.6 + (1 - brier) * 0.4));

      await sb.from('wc2026_agent_performance').insert({
        agent_id, accuracy: hit, brier, impact_score: impact, contribution: impact,
      });
      results.push({ agent_id, hit, brier, impact, samples: total });
    }

    return jsonResponse({ success: true, agents: results });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});