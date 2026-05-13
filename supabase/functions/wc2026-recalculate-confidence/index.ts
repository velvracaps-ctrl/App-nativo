// Calcula confiança dinâmica para um jogo
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

function levelOf(score: number): string {
  if (score >= 0.85) return 'Muito Alta';
  if (score >= 0.7) return 'Alta';
  if (score >= 0.5) return 'Média';
  if (score >= 0.3) return 'Baixa';
  return 'Muito Baixa';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { match_id } = await req.json();
    if (!match_id) return errorResponse('match_id required');
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);

    const [{ data: cons }, { data: ctx }, { data: unc }] = await Promise.all([
      sb.from('wc2026_consensus_engine').select('*').eq('match_id', match_id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      sb.from('wc2026_game_context').select('*').eq('match_id', match_id).maybeSingle(),
      sb.from('wc2026_uncertainty_engine').select('*').eq('match_id', match_id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    ]);

    const alignment = cons?.alignment_score ?? 0.5;
    const history = 0.5; // poderá usar reputação ponderada futuramente
    const context = 1 - (ctx?.zebra_potential ?? 0) * 0.5;
    const divergence = 1 - (cons?.conflict_score ?? 0);
    const stability = unc ? unc.recommendation_dampener : 1;
    const components = { alignment, history, context, divergence, stability };
    const score = Math.max(0, Math.min(1,
      alignment * 0.35 + history * 0.15 + context * 0.15 + divergence * 0.2 + stability * 0.15
    ));
    const level = levelOf(score);
    const stable = score >= 0.5 && (cons?.conflict_score ?? 0) < 0.4;

    const { data: saved, error } = await sb.from('wc2026_confidence_engine').insert({
      match_id,
      confidence_score: score,
      confidence_level: level,
      components,
      stable,
    }).select().single();

    if (error) return errorResponse(error.message, 500);
    return jsonResponse({ success: true, confidence: saved });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});