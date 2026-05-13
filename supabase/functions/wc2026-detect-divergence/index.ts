// Detecta divergência entre agentes para um jogo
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

    const { data: c } = await sb.from('wc2026_consensus_engine')
      .select('*').eq('match_id', match_id)
      .order('created_at', { ascending: false }).limit(1).maybeSingle();

    if (!c) return jsonResponse({ success: true, divergence: 0, stable: true, note: 'no consensus yet' });

    const divergence = c.conflict_score ?? 0;
    const stable = divergence < 0.35 && (c.consensus_score ?? 0) > 0.5;
    const contradictions: string[] = [];
    if (divergence > 0.5) contradictions.push('agents_contradictory');
    if (c.agents_aligned < c.agents_total * 0.5) contradictions.push('low_alignment');
    if (c.consensus_score < 0.4) contradictions.push('low_confidence');

    return jsonResponse({
      success: true,
      match_id,
      divergence,
      stable,
      consensus_score: c.consensus_score,
      alignment_score: c.alignment_score,
      contradictions,
    });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});