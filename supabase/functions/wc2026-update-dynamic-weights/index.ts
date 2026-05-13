// Atualiza pesos dinâmicos com base em contextual scores recentes
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: scores } = await sb.from('wc2026_contextual_scores').select('*');
    let updated = 0;
    for (const s of scores || []) {
      const w = Math.max(0.2, Math.min(2.0, 0.4 + s.score * 1.4));
      await sb.from('wc2026_dynamic_weights').upsert({
        agent_id: s.agent_id,
        context_key: s.context_key,
        base_weight: 1.0,
        contextual_weight: w,
        current_weight: w,
        sample_size: s.sample_size,
        last_adjusted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'agent_id,context_key' });
      updated++;
    }
    return jsonResponse({ success: true, updated });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});