// Registra a previsão de um agente para depois ser comparada ao resultado real
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { match_id, agent_id, prediction, confidence, context_key, weight_used } = await req.json();
    if (!match_id || !agent_id || !prediction) return errorResponse('match_id, agent_id, prediction required');
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data, error } = await sb.from('wc2026_prediction_accuracy').insert({
      match_id, agent_id, predicted: prediction,
      confidence_at_pred: confidence ?? null,
      context_key: context_key ?? null,
      weight_used: weight_used ?? null,
    }).select().single();
    if (error) return errorResponse(error.message, 500);
    return jsonResponse({ success: true, record: data });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});