// Calcula consenso ponderado entre agentes da Copa 2026
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { match_id, outputs } = await req.json();
    // outputs: [{ agent_id, prediction: {home_win, draw, away_win, over25, btts...}, confidence }]
    if (!match_id || !Array.isArray(outputs) || outputs.length === 0) {
      return errorResponse('match_id and outputs[] required');
    }
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);

    // Buscar contexto e pesos
    const { data: ctx } = await sb.from('wc2026_game_context').select('*').eq('match_id', match_id).maybeSingle();
    const ctxKey = ctx?.primary_type || 'global';
    const agentIds = outputs.map((o: any) => o.agent_id);

    const { data: weights } = await sb
      .from('wc2026_dynamic_weights')
      .select('agent_id, context_key, current_weight')
      .in('agent_id', agentIds)
      .in('context_key', [ctxKey, 'global']);

    const wMap = new Map<string, number>();
    for (const w of weights || []) {
      const k = `${w.agent_id}::${w.context_key}`;
      wMap.set(k, w.current_weight);
    }
    const getWeight = (a: string) =>
      wMap.get(`${a}::${ctxKey}`) ?? wMap.get(`${a}::global`) ?? 1.0;

    // Reputação como modulador
    const { data: reps } = await sb.from('wc2026_agent_reputation').select('agent_id, global_score, recent_score').in('agent_id', agentIds);
    const repMap = new Map((reps || []).map((r) => [r.agent_id, (r.recent_score ?? 0.5) * 0.6 + (r.global_score ?? 0.5) * 0.4]));

    // Agrega previsões ponderadas
    const aggregate: Record<string, { sum: number; w: number }> = {};
    let confSum = 0, confW = 0;
    for (const o of outputs as any[]) {
      const w = getWeight(o.agent_id) * (repMap.get(o.agent_id) ?? 0.5);
      const pred = o.prediction || {};
      for (const [k, v] of Object.entries(pred)) {
        if (typeof v !== 'number') continue;
        if (!aggregate[k]) aggregate[k] = { sum: 0, w: 0 };
        aggregate[k].sum += (v as number) * w;
        aggregate[k].w += w;
      }
      if (typeof o.confidence === 'number') { confSum += o.confidence * w; confW += w; }
    }

    const weighted: Record<string, number> = {};
    for (const [k, { sum, w }] of Object.entries(aggregate)) weighted[k] = w > 0 ? sum / w : 0;

    // Alinhamento: 1 - desvio médio normalizado
    const keys = Object.keys(weighted);
    let alignment = 1;
    let conflict = 0;
    if (keys.length > 0) {
      const deviations: number[] = [];
      for (const k of keys) {
        const values = (outputs as any[]).map((o) => o.prediction?.[k]).filter((v: any) => typeof v === 'number');
        if (values.length < 2) continue;
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
        deviations.push(Math.sqrt(variance));
      }
      const avgDev = deviations.length ? deviations.reduce((a, b) => a + b, 0) / deviations.length : 0;
      alignment = Math.max(0, 1 - avgDev * 2);
      conflict = Math.min(1, avgDev * 2);
    }

    const consensusScore = Math.min(1, alignment * 0.7 + (confW > 0 ? (confSum / confW) : 0.5) * 0.3);
    const strong = consensusScore >= 0.75 && conflict < 0.3;
    const agentsAligned = Math.round(alignment * outputs.length);

    const { data: saved, error } = await sb.from('wc2026_consensus_engine').insert({
      match_id,
      consensus_score: consensusScore,
      alignment_score: alignment,
      conflict_score: conflict,
      strong_consensus: strong,
      agents_aligned: agentsAligned,
      agents_total: outputs.length,
      weighted_prediction: weighted,
      divergence_details: { keys, ctxKey },
      context_snapshot: ctx || {},
    }).select().single();

    if (error) return errorResponse(error.message, 500);
    return jsonResponse({ success: true, consensus: saved });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});