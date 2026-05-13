// Após o jogo: valida previsões, identifica padrões e dispara recalibração
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, jsonResponse, errorResponse } from '../_wc2026_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const LOVABLE_AI_KEY = Deno.env.get('LOVABLE_API_KEY');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { match_id } = await req.json();
    if (!match_id) return errorResponse('match_id required');
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);

    const { data: match } = await sb.from('matches').select('*').eq('id', match_id).maybeSingle();
    if (!match) return errorResponse('match not found', 404);
    if (match.home_score == null || match.away_score == null) return errorResponse('match not finished');

    const home = match.home_score, away = match.away_score;
    const actual = {
      home_win: home > away ? 1 : 0,
      draw: home === away ? 1 : 0,
      away_win: away > home ? 1 : 0,
      over25: home + away > 2.5 ? 1 : 0,
      btts: home > 0 && away > 0 ? 1 : 0,
    };

    const { data: preds } = await sb.from('wc2026_prediction_accuracy')
      .select('*').eq('match_id', match_id).is('was_accurate', null);

    const correct: string[] = [];
    const incorrect: string[] = [];

    for (const p of preds || []) {
      const pred = (p.predicted || {}) as Record<string, number>;
      let acc = 0, n = 0, brierSum = 0;
      for (const k of Object.keys(actual)) {
        if (typeof pred[k] === 'number') {
          const a = (actual as any)[k];
          if (Math.round(pred[k]) === a) acc++;
          brierSum += (pred[k] - a) ** 2;
          n++;
        }
      }
      const wasAcc = n > 0 ? acc / n >= 0.5 : null;
      const brier = n > 0 ? brierSum / n : null;
      await sb.from('wc2026_prediction_accuracy').update({
        actual, was_accurate: wasAcc, brier_score: brier, calculated_at: new Date().toISOString(),
      }).eq('id', p.id);

      if (wasAcc === true) correct.push(p.agent_id);
      else if (wasAcc === false) incorrect.push(p.agent_id);
    }

    // Consensus correctness
    const { data: cons } = await sb.from('wc2026_consensus_engine')
      .select('*').eq('match_id', match_id).order('created_at', { ascending: false }).limit(1).maybeSingle();
    let consensusCorrect: boolean | null = null;
    if (cons?.weighted_prediction) {
      const wp = cons.weighted_prediction as Record<string, number>;
      let hits = 0, total = 0;
      for (const k of Object.keys(actual)) {
        if (typeof wp[k] === 'number') { total++; if (Math.round(wp[k]) === (actual as any)[k]) hits++; }
      }
      consensusCorrect = total > 0 ? hits / total >= 0.5 : null;
    }

    let whyFailed: string | null = null;
    let whySucceeded: string | null = null;
    if (LOVABLE_AI_KEY && (correct.length + incorrect.length) > 0) {
      try {
        const summary = `Jogo ${match.home_team} ${home} x ${away} ${match.away_team}. Acertaram: ${correct.join(', ') || '—'}. Erraram: ${incorrect.join(', ') || '—'}. Consenso ${consensusCorrect ? 'acertou' : 'errou'}.`;
        const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${LOVABLE_AI_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [
              { role: 'system', content: 'Você analisa o porquê de IAs esportivas terem acertado ou errado. Responda JSON: {"why_failed":"...","why_succeeded":"...","patterns":["..."]}' },
              { role: 'user', content: summary },
            ],
            response_format: { type: 'json_object' },
          }),
        });
        if (r.ok) {
          const j = await r.json();
          const parsed = JSON.parse(j.choices?.[0]?.message?.content || '{}');
          whyFailed = parsed.why_failed || null;
          whySucceeded = parsed.why_succeeded || null;
        }
      } catch (e) { console.warn('post-match AI failed', e); }
    }

    await sb.from('wc2026_post_match_learning').insert({
      match_id,
      consensus_was_correct: consensusCorrect,
      agents_correct: correct,
      agents_incorrect: incorrect,
      detected_patterns: { correct_count: correct.length, incorrect_count: incorrect.length },
      why_failed: whyFailed,
      why_succeeded: whySucceeded,
      applied_adjustments: { recalibration_triggered: true },
      context_snapshot: { home, away, status: match.status },
    });

    // Dispara recalibração e reputação async
    await Promise.all([
      sb.functions.invoke('wc2026-update-agent-reputation', { body: {} }),
      sb.functions.invoke('wc2026-calibrate-agents', { body: {} }),
    ]).catch(() => {});

    return jsonResponse({ success: true, correct, incorrect, consensus_correct: consensusCorrect });
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }
});