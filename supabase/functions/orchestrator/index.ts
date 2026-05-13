import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { requireAdminOrService } from "../_shared/internal-auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Configuração de batches para processamento paralelo
const BATCH_SIZE = 3; // Jogos por batch (reduzido para evitar timeout 504)
const MAX_CONCURRENT_BATCHES = 5; // Batches simultâneos

// Helper para processar batches em paralelo com limite de concorrência
async function processInParallel<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  maxConcurrent: number
): Promise<R[]> {
  const results: R[] = [];
  const executing: Promise<void>[] = [];

  for (const item of items) {
    const promise = processor(item).then(result => {
      results.push(result);
    });
    executing.push(promise);

    if (executing.length >= maxConcurrent) {
      await Promise.race(executing);
      // Remove completed promises
      for (let i = executing.length - 1; i >= 0; i--) {
        if (await Promise.race([executing[i], Promise.resolve('pending')]) !== 'pending') {
          executing.splice(i, 1);
        }
      }
    }
  }

  await Promise.all(executing);
  return results;
}

// Dividir array em chunks
function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const authError = await requireAdminOrService(req);
  if (authError) return authError;

  try {
    console.log('[ORCHESTRATOR] 🚀 Iniciando orquestração com processamento paralelo...');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const results = {
      timestamp: new Date().toISOString(),
      fetchMatches: { success: false, newMatches: 0, totalMatches: 0 },
      autoAnalyze: { success: false, analyzed: 0, alerts: 0, batches: 0 },
      validatePredictions: { success: false, validated: 0, matches: 0 },
      errors: [] as string[]
    };

    // ============================================
    // PASSO 1: Buscar novos jogos da API
    // ============================================
    console.log('[ORCHESTRATOR] 📥 Passo 1/3: Buscando jogos da API...');
    
    try {
      const fetchResponse = await fetch(`${supabaseUrl}/functions/v1/fetch-matches`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
        }
      });

      if (fetchResponse.ok) {
        const fetchData = await fetchResponse.json();
        results.fetchMatches = {
          success: true,
          newMatches: fetchData.stats?.inserted || fetchData.processed?.new || 0,
          totalMatches: fetchData.stats?.total || fetchData.processed?.total || 0
        };
        console.log(`[ORCHESTRATOR] ✅ Jogos buscados: ${results.fetchMatches.totalMatches} total, ${results.fetchMatches.newMatches} novos`);
      } else {
        const errorText = await fetchResponse.text();
        throw new Error(`Erro ao buscar jogos: ${fetchResponse.status} - ${errorText}`);
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('[ORCHESTRATOR] ❌ Erro ao buscar jogos:', errorMsg);
      results.errors.push(`Busca de jogos: ${errorMsg}`);
    }

    // ============================================
    // PASSO 2: Analisar jogos em BATCHES PARALELOS
    // ============================================
    console.log('[ORCHESTRATOR] 🤖 Passo 2/3: Analisando jogos com IA (processamento paralelo)...');
    
    try {
      const now = new Date();
      const next6h = new Date(now.getTime() + 6 * 60 * 60 * 1000);
      const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const next7days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // Buscar jogos LIVE (sempre reanalisar)
      const { data: liveMatches } = await supabase
        .from('matches')
        .select('id')
        .eq('status', 'live')
        .order('match_date', { ascending: true })
        .limit(30);

      // Buscar jogos nas próximas 6h (forçar reanálise mesmo com predições)
      const { data: imminentMatches } = await supabase
        .from('matches')
        .select('id')
        .eq('status', 'upcoming')
        .gte('match_date', now.toISOString())
        .lte('match_date', next6h.toISOString())
        .order('match_date', { ascending: true })
        .limit(20);

      // Buscar jogos 6h-24h sem predições
      const { data: soonMatches } = await supabase
        .from('matches')
        .select('id, predictions(id)')
        .eq('status', 'upcoming')
        .gt('match_date', next6h.toISOString())
        .lte('match_date', next24h.toISOString())
        .order('match_date', { ascending: true })
        .limit(50);

      // Buscar jogos 1-7 dias sem predições
      const { data: futureMatches } = await supabase
        .from('matches')
        .select('id, predictions(id)')
        .eq('status', 'upcoming')
        .gt('match_date', next24h.toISOString())
        .lte('match_date', next7days.toISOString())
        .order('match_date', { ascending: true })
        .limit(100);

      // Filtrar jogos sem predições
      const soonWithoutPreds = (soonMatches || [])
        .filter(m => !m.predictions || m.predictions.length === 0)
        .map(m => m.id);

      const futureWithoutPreds = (futureMatches || [])
        .filter(m => !m.predictions || m.predictions.length === 0)
        .map(m => m.id);

      // Combinar IDs únicos por prioridade: live > iminente > em breve > futuro
      const liveIds = (liveMatches || []).map(m => m.id);
      const imminentIds = (imminentMatches || []).map(m => m.id);
      
      const allMatchIds = [...new Set([
        ...liveIds, 
        ...imminentIds, 
        ...soonWithoutPreds, 
        ...futureWithoutPreds.slice(0, 50) // Limitar futuro para não sobrecarregar
      ])];

      console.log(`[ORCHESTRATOR] 📊 Total de jogos para análise: ${allMatchIds.length}`);
      console.log(`[ORCHESTRATOR]    → Live: ${liveIds.length}, Iminente (6h): ${imminentIds.length}, Em breve (24h): ${soonWithoutPreds.length}, Futuro (7d): ${futureWithoutPreds.length}`);

      if (allMatchIds.length === 0) {
        results.autoAnalyze = { success: true, analyzed: 0, alerts: 0, batches: 0 };
        console.log('[ORCHESTRATOR] ℹ️ Nenhum jogo para analisar');
      } else {
        // Dividir em batches
        const batches = chunkArray(allMatchIds, BATCH_SIZE);
        console.log(`[ORCHESTRATOR] 📦 Dividido em ${batches.length} batches de até ${BATCH_SIZE} jogos`);

        // Processar batches em paralelo
        let totalAnalyzed = 0;
        let totalAlerts = 0;
        let batchErrors = 0;

        const processBatch = async (batch: string[], batchIndex: number): Promise<{ analyzed: number; alerts: number; success: boolean }> => {
          try {
            console.log(`[ORCHESTRATOR] 🔄 Batch ${batchIndex + 1}/${batches.length}: ${batch.length} jogos`);
            
            const analyzeResponse = await fetch(`${supabaseUrl}/functions/v1/auto-analyze-matches`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${supabaseKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ matchIds: batch })
            });

            if (analyzeResponse.ok) {
              const analyzeData = await analyzeResponse.json();
              console.log(`[ORCHESTRATOR] ✅ Batch ${batchIndex + 1}: ${analyzeData.analyzed || 0} jogos analisados`);
              return {
                analyzed: analyzeData.analyzed || 0,
                alerts: analyzeData.alerts?.length || 0,
                success: true
              };
            } else {
              const errorText = await analyzeResponse.text();
              console.error(`[ORCHESTRATOR] ❌ Batch ${batchIndex + 1} falhou: ${analyzeResponse.status}`);
              return { analyzed: 0, alerts: 0, success: false };
            }
          } catch (error) {
            console.error(`[ORCHESTRATOR] ❌ Erro no batch ${batchIndex + 1}:`, error);
            return { analyzed: 0, alerts: 0, success: false };
          }
        };

        // Executar batches com limite de concorrência
        const batchPromises = batches.map((batch, index) => processBatch(batch, index));
        
        // Processar em grupos de MAX_CONCURRENT_BATCHES
        for (let i = 0; i < batchPromises.length; i += MAX_CONCURRENT_BATCHES) {
          const currentBatch = batchPromises.slice(i, i + MAX_CONCURRENT_BATCHES);
          const batchResults = await Promise.all(currentBatch);
          
          for (const result of batchResults) {
            totalAnalyzed += result.analyzed;
            totalAlerts += result.alerts;
            if (!result.success) batchErrors++;
          }
        }

        results.autoAnalyze = {
          success: batchErrors === 0,
          analyzed: totalAnalyzed,
          alerts: totalAlerts,
          batches: batches.length
        };

        console.log(`[ORCHESTRATOR] ✅ Análise paralela concluída: ${totalAnalyzed} jogos em ${batches.length} batches (${batchErrors} erros)`);
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('[ORCHESTRATOR] ❌ Erro ao analisar jogos:', errorMsg);
      results.errors.push(`Análise de jogos: ${errorMsg}`);
    }

    // ============================================
    // PASSO 3: Validar predições de jogos finalizados
    // ============================================
    console.log('[ORCHESTRATOR] ✅ Passo 3/3: Validando predições de jogos finalizados...');
    
    try {
      const { data: finishedMatches, error: matchError } = await supabase
        .from('matches')
        .select('id')
        .eq('status', 'finished')
        .order('match_date', { ascending: false })
        .limit(50);

      if (matchError) throw matchError;

      if (finishedMatches && finishedMatches.length > 0) {
        const { data: existingResults } = await supabase
          .from('prediction_results')
          .select('match_id')
          .in('match_id', finishedMatches.map(m => m.id));

        const validatedMatchIds = new Set(existingResults?.map(r => r.match_id) || []);
        const matchesToValidate = finishedMatches.filter(m => !validatedMatchIds.has(m.id));

        console.log(`[ORCHESTRATOR] 📊 ${matchesToValidate.length} partidas pendentes de validação`);

        let totalValidated = 0;

        // Validar em paralelo (máximo 5 simultâneas)
        const validatePromises = matchesToValidate.slice(0, 15).map(async (match) => {
          try {
            const validateResponse = await fetch(`${supabaseUrl}/functions/v1/validate-predictions`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${supabaseKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ matchId: match.id })
            });

            if (validateResponse.ok) {
              const validateData = await validateResponse.json();
              return validateData.validated || 0;
            }
            return 0;
          } catch {
            return 0;
          }
        });

        // Executar em grupos de 5
        for (let i = 0; i < validatePromises.length; i += 5) {
          const batch = validatePromises.slice(i, i + 5);
          const batchResults = await Promise.all(batch);
          totalValidated += batchResults.reduce((a, b) => a + b, 0);
        }

        results.validatePredictions = {
          success: true,
          validated: totalValidated,
          matches: Math.min(matchesToValidate.length, 15)
        };
        
        console.log(`[ORCHESTRATOR] ✅ Validação concluída: ${totalValidated} predições em ${results.validatePredictions.matches} partidas`);
      } else {
        results.validatePredictions = { success: true, validated: 0, matches: 0 };
        console.log('[ORCHESTRATOR] ℹ️ Nenhuma partida finalizada para validar');
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('[ORCHESTRATOR] ❌ Erro ao validar predições:', errorMsg);
      results.errors.push(`Validação de predições: ${errorMsg}`);
    }

    // ============================================
    // RESUMO FINAL
    // ============================================
    const totalSuccess = results.fetchMatches.success && results.autoAnalyze.success && results.validatePredictions.success;
    
    console.log('[ORCHESTRATOR] 📊 RESUMO DA EXECUÇÃO (PARALELO):');
    console.log(`  ✓ Jogos buscados: ${results.fetchMatches.totalMatches} (${results.fetchMatches.newMatches} novos)`);
    console.log(`  ✓ Jogos analisados: ${results.autoAnalyze.analyzed} em ${results.autoAnalyze.batches} batches`);
    console.log(`  ✓ Alertas premium: ${results.autoAnalyze.alerts}`);
    console.log(`  ✓ Predições validadas: ${results.validatePredictions.validated} em ${results.validatePredictions.matches} partidas`);
    console.log(`  ✓ Erros: ${results.errors.length}`);
    console.log(`  ✓ Status: ${totalSuccess ? '🟢 SUCESSO' : '🔴 ERRO PARCIAL'}`);

    if (results.errors.length > 0) {
      console.error('[ORCHESTRATOR] ⚠️ Erros encontrados:');
      results.errors.forEach(err => console.error(`  - ${err}`));
    }

    console.log('[ORCHESTRATOR] ✅ Orquestração paralela concluída!');

    return new Response(
      JSON.stringify({ 
        success: totalSuccess,
        ...results,
        message: totalSuccess 
          ? `Sistema paralelo: ${results.fetchMatches.totalMatches} jogos, ${results.autoAnalyze.analyzed} analisados em ${results.autoAnalyze.batches} batches, ${results.validatePredictions.validated} validados`
          : 'Execução concluída com erros - verifique logs'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: totalSuccess ? 200 : 207
      }
    );

  } catch (error) {
    console.error('[ORCHESTRATOR] 💥 Erro fatal:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        timestamp: new Date().toISOString()
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
