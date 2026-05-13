// Mede a incerteza/instabilidade da análise para um jogo
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { match_id } = await req.json();
    if (!match_id) return errorResponse('match_id required');
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);

    const [{ data: cons }, { data: ctx }] = await Promise.all([
      sb.from('wc2026_consensus_engine').select('*').eq('match_id', match_id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      sb.from('wc2026_game_context').select('*').eq('match_id', match_id).maybeSingle(),
    ]);

    const divergence = cons?.conflict_score ?? 0;
    const low = (cons?.consensus_score ?? 0.5) < 0.4;
    const chaotic = (ctx?.primary_type === 'caotico') || (ctx?.zebra_potential ?? 0) > 0.6;
    const high_divergence = divergence > 0.5;
    const bad_signals = low && high_divergence;

    const uncertainty = Math.min(1, divergence * 0.6 + (low ? 0.3 : 0) + (chaotic ? 0.2 : 0));
    const dampener = Math.max(0.3, 1 - uncertainty);
    const reasoning = [
      high_divergence ? 'Alta divergência entre agentes' : null,
      low ? 'Consenso fraco' : null,
      chaotic ? 'Contexto caótico/zebra alta' : null,
    ].filter(Boolean).join(' • ') || 'Cenário estável';

    const { data: saved, error } = await sb.from('wc2026_uncertainty_engine').insert({
      match_id,
      uncertainty_score: uncertainty,
      high_divergence, bad_signals, chaotic_context: chaotic,
      recommendation_dampener: dampener,
      reasoning,
    }).select().single();

    if (error) return errorResponse(error.message, 500);
    return jsonResponse({ success: true, uncertainty: saved });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});