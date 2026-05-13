// Classifica o contexto de um jogo da Copa 2026 (clássico, mata-mata, emocional, etc.)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const LOVABLE_AI_KEY = Deno.env.get('LOVABLE_API_KEY');

const KNOCKOUT_ROUNDS = ['r16', 'qf', 'sf', 'final', 'oitavas', 'quartas', 'semi'];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { match_id, match } = await req.json();
    if (!match_id) return errorResponse('match_id required');
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);

    let m = match;
    if (!m) {
      const { data } = await sb.from('matches').select('*').eq('id', match_id).maybeSingle();
      m = data;
    }
    if (!m) return errorResponse('match not found', 404);

    const round = String(m.round || m.phase || '').toLowerCase();
    const knockout = KNOCKOUT_ROUNDS.some((r) => round.includes(r));
    const home = String(m.home_team || '').toLowerCase();
    const away = String(m.away_team || '').toLowerCase();

    // Heurística inicial
    const rivalry = /brasil|argentina|alemanha|frança|france|england|inglaterra/.test(home + ' ' + away)
      && /brasil|argentina|alemanha|frança|france|england|inglaterra/.test(away);

    const types: string[] = [];
    if (knockout) types.push('mata_mata'); else types.push('fase_grupos');
    if (rivalry) types.push('classico');
    if (knockout) types.push('pressao', 'emocional');

    let primary = knockout ? 'mata_mata' : 'fase_grupos';
    let intensity = knockout ? 0.85 : 0.55;
    let emotional = knockout ? 0.8 : 0.5;
    let physical = 0.6;
    let tactical = 0.6;
    let zebra = 0;
    let pressure = knockout ? 0.85 : 0.5;

    // Refinamento por IA (Lovable AI Gateway) se disponível
    if (LOVABLE_AI_KEY) {
      try {
        const prompt = `Classifique o jogo da Copa 2026 em JSON estrito.
Times: ${m.home_team} vs ${m.away_team}. Fase: ${round}. Knockout: ${knockout}.
Retorne SOMENTE JSON: {"primary":"mata_mata|fase_grupos|classico|emocional|fisico|tecnico|aberto|fechado|zebra|pressao|equilibrado|caotico|defensivo|ofensivo","secondary":["..."],"intensity":0..1,"emotional":0..1,"physical":0..1,"tactical":0..1,"zebra":0..1,"pressure":0..1}`;
        const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${LOVABLE_AI_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
          }),
        });
        if (r.ok) {
          const j = await r.json();
          const parsed = JSON.parse(j.choices?.[0]?.message?.content || '{}');
          if (parsed.primary) primary = parsed.primary;
          if (Array.isArray(parsed.secondary)) types.push(...parsed.secondary);
          if (typeof parsed.intensity === 'number') intensity = parsed.intensity;
          if (typeof parsed.emotional === 'number') emotional = parsed.emotional;
          if (typeof parsed.physical === 'number') physical = parsed.physical;
          if (typeof parsed.tactical === 'number') tactical = parsed.tactical;
          if (typeof parsed.zebra === 'number') zebra = parsed.zebra;
          if (typeof parsed.pressure === 'number') pressure = parsed.pressure;
        }
      } catch (e) { console.warn('AI classify failed', e); }
    }

    const unique = Array.from(new Set(types));
    const { data: saved, error } = await sb.from('wc2026_game_context').upsert({
      match_id,
      primary_type: primary,
      secondary_types: unique,
      intensity, emotional_load: emotional, physical_load: physical,
      tactical_complexity: tactical, zebra_potential: zebra, pressure_index: pressure,
      knockout, rivalry,
      classified_by: LOVABLE_AI_KEY ? 'ai' : 'heuristic',
      metadata: { round, home_team: m.home_team, away_team: m.away_team },
      updated_at: new Date().toISOString(),
    }, { onConflict: 'match_id' }).select().single();

    if (error) return errorResponse(error.message, 500);
    return jsonResponse({ success: true, context: saved });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});