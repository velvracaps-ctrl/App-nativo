// Atualiza reputação dos agentes com base em accuracy histórica
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const { agent_id: only } = await req.json().catch(() => ({}));

    const { data: rows, error } = await sb
      .from('wc2026_prediction_accuracy')
      .select('agent_id, was_accurate, brier_score, calculated_at');
    if (error) return errorResponse(error.message, 500);

    const groups = new Map<string, { all: any[]; recent: any[] }>();
    const cutoff = Date.now() - 14 * 86400000;
    for (const r of rows || []) {
      if (only && r.agent_id !== only) continue;
      if (!groups.has(r.agent_id)) groups.set(r.agent_id, { all: [], recent: [] });
      const g = groups.get(r.agent_id)!;
      g.all.push(r);
      if (new Date(r.calculated_at).getTime() >= cutoff) g.recent.push(r);
    }

    const results: any[] = [];
    for (const [agent_id, g] of groups) {
      const total = g.all.length;
      const correct = g.all.filter((x) => x.was_accurate === true).length;
      const recentCorrect = g.recent.filter((x) => x.was_accurate === true).length;
      const hit = total ? correct / total : 0.5;
      const recent = g.recent.length ? recentCorrect / g.recent.length : hit;
      const brier = g.all.length
        ? g.all.reduce((a, b) => a + (b.brier_score ?? 0.25), 0) / g.all.length
        : 0.25;
      // ELO-like rating: 1000 base, ajusta ±200 conforme hit rate
      const rating = 1000 + (hit - 0.5) * 400;
      const global = Math.max(0, Math.min(1, hit * 0.7 + (1 - brier) * 0.3));
      const recentScore = Math.max(0, Math.min(1, recent * 0.7 + (1 - brier) * 0.3));

      await sb.from('wc2026_agent_reputation').upsert({
        agent_id, rating,
        global_score: global,
        recent_score: recentScore,
        historical_score: hit,
        hit_rate: hit,
        miss_rate: 1 - hit,
        contribution_score: global,
        total_predictions: total,
        correct_predictions: correct,
        last_recalibrated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'agent_id' });

      results.push({ agent_id, rating, hit, recent, brier });
    }

    return jsonResponse({ success: true, updated: results.length, agents: results });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});