import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { requireAdminOrService } from "../_shared/internal-auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SyncResult {
  step: string;
  success: boolean;
  data?: any;
  error?: string;
  duration: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const authError = await requireAdminOrService(req);
  if (authError) return authError;

  const startTime = Date.now();
  console.log('[MASTER-SYNC] 🚀 Iniciando sincronização completa do ecossistema...');

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  const results: SyncResult[] = [];

  // ============================================
  // PASSO 1: Buscar jogos da API externa
  // ============================================
  const step1Start = Date.now();
  try {
    console.log('[MASTER-SYNC] 📥 STEP 1/8: Buscando jogos da API...');
    
    const response = await fetch(`${supabaseUrl}/functions/v1/fetch-matches`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      }
    });

    const data = response.ok ? await response.json() : null;
    results.push({
      step: 'fetch-matches',
      success: response.ok,
      data: data ? { inserted: data.stats?.inserted || 0, updated: data.stats?.updated || 0, total: data.stats?.total || 0 } : null,
      error: !response.ok ? `HTTP ${response.status}` : undefined,
      duration: Date.now() - step1Start
    });
    console.log(`[MASTER-SYNC] ✅ Jogos: ${data?.stats?.total || 0} total, ${data?.stats?.inserted || 0} novos`);
  } catch (error) {
    results.push({ step: 'fetch-matches', success: false, error: String(error), duration: Date.now() - step1Start });
    console.error('[MASTER-SYNC] ❌ Erro fetch-matches:', error);
  }

  // ============================================
  // PASSO 1.5: Sincronizar stats reais (escanteios/cartões) de jogos finalizados
  // ============================================
  const step15Start = Date.now();
  try {
    console.log('[MASTER-SYNC] 📊 STEP 1.5/8: Sincronizando stats reais de jogos finalizados...');

    const response = await fetch(`${supabaseUrl}/functions/v1/fetch-match-statistics`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ mode: 'finished', limit: 30 })
    });

    const data = response.ok ? await response.json() : null;
    results.push({
      step: 'fetch-real-stats',
      success: response.ok,
      data: data ? { realStatsUpdated: data.realStatsUpdated || 0, errors: data.errors || 0 } : null,
      error: !response.ok ? `HTTP ${response.status}` : undefined,
      duration: Date.now() - step15Start
    });
    console.log(`[MASTER-SYNC] ✅ Stats reais: ${data?.realStatsUpdated || 0} jogos atualizados`);
  } catch (error) {
    results.push({ step: 'fetch-real-stats', success: false, error: String(error), duration: Date.now() - step15Start });
    console.error('[MASTER-SYNC] ❌ Erro fetch-real-stats:', error);
  }

  // ============================================
  // PASSO 2: Atualizar estatísticas de jogos ao vivo
  // ============================================
  const step2Start = Date.now();
  try {
    console.log('[MASTER-SYNC] 📊 STEP 2/8: Atualizando stats de jogos ao vivo...');
    
    const { data: liveMatches, error } = await supabase
      .from('matches')
      .select('id, home_team, away_team, elapsed')
      .eq('status', 'live');

    if (!error && liveMatches) {
      results.push({
        step: 'live-stats-update',
        success: true,
        data: { liveCount: liveMatches.length },
        duration: Date.now() - step2Start
      });
      console.log(`[MASTER-SYNC] ✅ ${liveMatches.length} jogos ao vivo monitorados`);
    }
  } catch (error) {
    results.push({ step: 'live-stats-update', success: false, error: String(error), duration: Date.now() - step2Start });
  }

  // ============================================
  // PASSO 3: Gerar análises AI para jogos pendentes
  // ============================================
  const step3Start = Date.now();
  try {
    console.log('[MASTER-SYNC] 🤖 STEP 3/8: Gerando análises AI...');
    
    const response = await fetch(`${supabaseUrl}/functions/v1/auto-analyze-matches`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      }
    });

    const data = response.ok ? await response.json() : null;
    results.push({
      step: 'auto-analyze',
      success: response.ok,
      data: data ? { analyzed: data.analyzed || 0, alerts: data.alerts?.length || 0 } : null,
      error: !response.ok ? `HTTP ${response.status}` : undefined,
      duration: Date.now() - step3Start
    });
    console.log(`[MASTER-SYNC] ✅ ${data?.analyzed || 0} jogos analisados, ${data?.alerts?.length || 0} alertas`);
  } catch (error) {
    results.push({ step: 'auto-analyze', success: false, error: String(error), duration: Date.now() - step3Start });
    console.error('[MASTER-SYNC] ❌ Erro auto-analyze:', error);
  }

  // ============================================
  // PASSO 3.5: ORACLE — Drift detector + Maestro ensemble
  // ============================================
  const oracleStart = Date.now();
  try {
    console.log('[MASTER-SYNC] 🔮 STEP 3.5/8: Oracle (drift + ensemble)...');

    // Sentinel: detecta drift e prepara market_scores para o Maestro
    const driftRes = await fetch(`${supabaseUrl}/functions/v1/agent-drift-detector`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${supabaseKey}`, 'Content-Type': 'application/json' },
    });
    const drift = driftRes.ok ? await driftRes.json() : null;

    // Maestro: aplica ensemble nas predições das próximas 36h
    const ensembleRes = await fetch(`${supabaseUrl}/functions/v1/agent-ensemble`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${supabaseKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit: 50 }),
    });
    const ensemble = ensembleRes.ok ? await ensembleRes.json() : null;

    results.push({
      step: 'oracle',
      success: driftRes.ok && ensembleRes.ok,
      data: {
        drift_detected: drift?.drift_detected ?? 0,
        blocked_markets: drift?.blocked?.length ?? 0,
        ensemble_processed: ensemble?.processed ?? 0,
        ensemble_published: ensemble?.published ?? 0,
      },
      duration: Date.now() - oracleStart,
    });
    console.log(`[MASTER-SYNC] ✅ Oracle: drift=${drift?.drift_detected ?? 0}, ensemble=${ensemble?.published ?? 0}`);
  } catch (error) {
    results.push({ step: 'oracle', success: false, error: String(error), duration: Date.now() - oracleStart });
    console.error('[MASTER-SYNC] ❌ Erro oracle:', error);
  }

  // ============================================
  // PASSO 4: Validar predições de jogos finalizados
  // ============================================
  const step4Start = Date.now();
  try {
    console.log('[MASTER-SYNC] ✓ STEP 4/8: Validando predições...');
    
    // Buscar jogos finalizados sem validação
    const { data: finishedMatches } = await supabase
      .from('matches')
      .select('id')
      .eq('status', 'finished')
      .order('match_date', { ascending: false })
      .limit(100);

    if (finishedMatches && finishedMatches.length > 0) {
      const { data: existingResults } = await supabase
        .from('prediction_results')
        .select('match_id')
        .in('match_id', finishedMatches.map(m => m.id));

      const validatedIds = new Set(existingResults?.map(r => r.match_id) || []);
      const toValidate = finishedMatches.filter(m => !validatedIds.has(m.id));

      let validated = 0;
      for (const match of toValidate.slice(0, 20)) {
        try {
          const response = await fetch(`${supabaseUrl}/functions/v1/validate-predictions`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${supabaseKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ matchId: match.id })
          });
          if (response.ok) {
            const data = await response.json();
            validated += data.validated || 0;
          }
        } catch (e) {
          console.error(`Erro validando ${match.id}:`, e);
        }
      }

      results.push({
        step: 'validate-predictions',
        success: true,
        data: { validated, matchesProcessed: Math.min(toValidate.length, 20), pending: toValidate.length },
        duration: Date.now() - step4Start
      });
      console.log(`[MASTER-SYNC] ✅ ${validated} predições validadas`);
    }
  } catch (error) {
    results.push({ step: 'validate-predictions', success: false, error: String(error), duration: Date.now() - step4Start });
    console.error('[MASTER-SYNC] ❌ Erro validate-predictions:', error);
  }

  // ============================================
  // PASSO 5: Atualizar métricas de acurácia
  // ============================================
  const step5Start = Date.now();
  try {
    console.log('[MASTER-SYNC] 📈 STEP 5/8: Atualizando métricas de acurácia...');
    
    const { data: predictionResults } = await supabase
      .from('prediction_results')
      .select('was_accurate, brier_score, predicted_probability');

    if (predictionResults && predictionResults.length > 0) {
      const total = predictionResults.length;
      const correct = predictionResults.filter(r => r.was_accurate).length;
      const accuracyRate = (correct / total) * 100;
      const avgBrierScore = predictionResults.reduce((sum, r) => sum + (r.brier_score || 0), 0) / total;
      const avgProbability = predictionResults.reduce((sum, r) => sum + r.predicted_probability, 0) / total;

      await supabase
        .from('accuracy_metrics')
        .upsert({
          metric_type: 'global',
          metric_key: 'overall',
          total_predictions: total,
          correct_predictions: correct,
          accuracy_rate: accuracyRate,
          avg_brier_score: avgBrierScore,
          avg_predicted_probability: avgProbability,
          last_calculated_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'metric_type,metric_key' });

      results.push({
        step: 'accuracy-metrics',
        success: true,
        data: { total, correct, accuracyRate: accuracyRate.toFixed(2), avgBrier: avgBrierScore.toFixed(4) },
        duration: Date.now() - step5Start
      });
      console.log(`[MASTER-SYNC] ✅ Acurácia: ${accuracyRate.toFixed(1)}% (${correct}/${total})`);
    }
  } catch (error) {
    results.push({ step: 'accuracy-metrics', success: false, error: String(error), duration: Date.now() - step5Start });
    console.error('[MASTER-SYNC] ❌ Erro accuracy-metrics:', error);
  }

  // ============================================
  // PASSO 6: Validar posts da comunidade
  // ============================================
  const step6Start = Date.now();
  try {
    console.log('[MASTER-SYNC] 👥 STEP 6/8: Validando posts da comunidade...');
    
    const response = await fetch(`${supabaseUrl}/functions/v1/validate-community-posts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      }
    });

    const data = response.ok ? await response.json() : null;
    results.push({
      step: 'validate-community',
      success: response.ok,
      data: data ? { validated: data.validated || 0 } : null,
      duration: Date.now() - step6Start
    });
    console.log(`[MASTER-SYNC] ✅ ${data?.validated || 0} posts validados`);
  } catch (error) {
    results.push({ step: 'validate-community', success: false, error: String(error), duration: Date.now() - step6Start });
  }

  // ============================================
  // PASSO 7: Limpar dados antigos
  // ============================================
  const step7Start = Date.now();
  try {
    console.log('[MASTER-SYNC] 🧹 STEP 7/8: Limpando dados antigos...');

    // Usar função SQL com batching para evitar timeout (>8s no DELETE direto)
    const { data: deletedCount, error: cleanupErr } = await supabase
      .rpc('cleanup_old_finished_matches', { p_days_old: 30, p_batch_size: 500 });

    results.push({
      step: 'cleanup',
      success: !cleanupErr,
      data: { deleted: deletedCount || 0 },
      error: cleanupErr?.message,
      duration: Date.now() - step7Start
    });
    console.log(`[MASTER-SYNC] ✅ Limpeza: ${deletedCount || 0} jogos antigos removidos`);
  } catch (error) {
    results.push({ step: 'cleanup', success: false, error: String(error), duration: Date.now() - step7Start });
  }

  // ============================================
  // RESUMO FINAL
  // ============================================
  const totalDuration = Date.now() - startTime;
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;

  console.log('[MASTER-SYNC] ═══════════════════════════════════════');
  console.log('[MASTER-SYNC] 📊 RESUMO DA SINCRONIZAÇÃO');
  console.log(`[MASTER-SYNC] ⏱️ Duração total: ${totalDuration}ms`);
  console.log(`[MASTER-SYNC] ✅ Sucesso: ${successCount}/8 passos`);
  console.log(`[MASTER-SYNC] ❌ Falhas: ${failCount}/8 passos`);
  results.forEach(r => {
    console.log(`[MASTER-SYNC]   ${r.success ? '✓' : '✗'} ${r.step}: ${r.duration}ms`);
  });
  console.log('[MASTER-SYNC] ═══════════════════════════════════════');

  // Salvar log de sincronização
  await supabase
    .from('accuracy_metrics')
    .upsert({
      metric_type: 'sync_log',
      metric_key: 'last_sync',
      total_predictions: successCount,
      correct_predictions: 8,
      accuracy_rate: (successCount / 8) * 100,
      last_calculated_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }, { onConflict: 'metric_type,metric_key' });

  return new Response(
    JSON.stringify({
      success: failCount === 0,
      timestamp: new Date().toISOString(),
      duration: totalDuration,
      steps: results,
      summary: {
        total: 8,
        success: successCount,
        failed: failCount
      }
    }),
    {
      status: failCount === 0 ? 200 : 207,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  );
});
