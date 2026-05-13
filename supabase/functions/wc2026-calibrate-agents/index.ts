// Recalibra pesos base e contextuais dos agentes da Copa 2026
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const start = Date.now();
  try {
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const { agent_id: only } = await req.json().catch(() => ({}));

    // Agrega performance dos últimos 30 dias
    const { data: perf, error } = await sb
      .from('wc2026_agent_performance')
      .select('agent_id, context_key, accuracy, brier, impact_score')
      .gte('recorded_at', new Date(Date.now() - 30 * 86400000).toISOString());
    if (error) return errorResponse(error.message, 500);

    const groups = new Map<string, { acc: number[]; brier: number[]; impact: number[] }>();
    for (const r of perf || []) {
      if (only && r.agent_id !== only) continue;
      const key = `${r.agent_id}::${r.context_key || 'global'}`;
      if (!groups.has(key)) groups.set(key, { acc: [], brier: [], impact: [] });
      const g = groups.get(key)!;
      if (typeof r.accuracy === 'number') g.acc.push(r.accuracy);
      if (typeof r.brier === 'number') g.brier.push(r.brier);
      if (typeof r.impact_score === 'number') g.impact.push(r.impact_score);
    }

    const adjustments: Record<string, any> = {};
    const agentsAffected = new Set<string>();

    for (const [key, g] of groups) {
      const [agent_id, context_key] = key.split('::');
      agentsAffected.add(agent_id);
      const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0.5;
      const acc = avg(g.acc);
      const brier = avg(g.brier);
      const impact = avg(g.impact);
      // Peso: combina acurácia (alta = bom) e brier (baixo = bom) e impacto
      const score = Math.max(0.1, Math.min(2.0, 0.4 + acc * 0.6 + (1 - brier) * 0.4 + impact * 0.2));
      const sample = g.acc.length || g.brier.length || g.impact.length;

      await sb.from('wc2026_dynamic_weights').upsert({
        agent_id, context_key,
        base_weight: 1.0,
        contextual_weight: score,
        current_weight: score,
        sample_size: sample,
        last_adjusted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'agent_id,context_key' });

      await sb.from('wc2026_contextual_scores').upsert({
        agent_id, context_key,
        score: acc, hit_rate: acc, sample_size: sample,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'agent_id,context_key' });

      adjustments[key] = { score, acc, brier, impact, sample };
    }

    const duration = Date.now() - start;
    await sb.from('wc2026_calibration_logs').insert({
      run_type: only ? 'agent' : 'full',
      agents_affected: Array.from(agentsAffected),
      adjustments,
      metrics: { total_groups: groups.size, samples: perf?.length || 0 },
      triggered_by: 'wc2026-calibrate-agents',
      duration_ms: duration,
    });

    return jsonResponse({ success: true, groups: groups.size, agents: agentsAffected.size, duration_ms: duration });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});