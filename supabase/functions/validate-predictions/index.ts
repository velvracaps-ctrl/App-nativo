import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Normalize market name for comparison
function normalizeMarketName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9\s\.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Extract number from market name (e.g., "over 2.5" -> 2.5)
function extractNumber(name: string): number | null {
  const match = name.match(/(\d+\.?\d*)/);
  return match ? parseFloat(match[1]) : null;
}

// Validate prediction based on market type and actual match result
function validatePrediction(
  prediction: any,
  homeScore: number,
  awayScore: number,
  homeTeam: string,
  awayTeam: string
): boolean | null {
  const totalGoals = homeScore + awayScore;
  const marketName = normalizeMarketName(prediction.market_name);
  const marketType = prediction.market_type?.toLowerCase() || '';
  
  // Result-based predictions
  if (marketType === 'result' || marketName.includes('vitoria') || marketName.includes('empate')) {
    if (marketName.includes('casa') || marketName.includes('home') || 
        marketName.includes('1') && !marketName.includes('x') && !marketName.includes('2')) {
      return homeScore > awayScore;
    }
    if (marketName.includes('fora') || marketName.includes('away') || 
        marketName.includes('visitante') || marketName.includes('2') && !marketName.includes('x') && !marketName.includes('1')) {
      return awayScore > homeScore;
    }
    if (marketName.includes('empate') || marketName.includes('draw') || marketName === 'x') {
      return homeScore === awayScore;
    }
  }

  // Over/Under goals
  if (marketType === 'goals' || marketName.includes('gol') || marketName.includes('goal') ||
      marketName.includes('over') || marketName.includes('under') ||
      marketName.includes('acima') || marketName.includes('abaixo') ||
      marketName.includes('mais de') || marketName.includes('menos de')) {
    const threshold = extractNumber(prediction.market_name);
    if (threshold !== null) {
      const isOver = marketName.includes('over') || marketName.includes('acima') || 
                     marketName.includes('mais de') || marketName.includes('+');
      const isUnder = marketName.includes('under') || marketName.includes('abaixo') || 
                      marketName.includes('menos de') || marketName.includes('-');
      
      if (isOver) return totalGoals > threshold;
      if (isUnder) return totalGoals < threshold;
    }
  }

  // BTTS (Both Teams To Score)
  if (marketType === 'btts' || marketName.includes('btts') || marketName.includes('ambas') || 
      marketName.includes('both teams') || marketName.includes('marcam')) {
    const bothScored = homeScore > 0 && awayScore > 0;
    
    if (marketName.includes('sim') || marketName.includes('yes') || 
        (marketName.includes('ambas') && !marketName.includes('nao') && !marketName.includes('no'))) {
      return bothScored;
    }
    if (marketName.includes('nao') || marketName.includes('no')) {
      return !bothScored;
    }
    return bothScored;
  }

  // Double Chance
  if (marketType === 'double_chance' || marketName.includes('1x') || marketName.includes('x2') || 
      marketName.includes('12') || marketName.includes('dupla chance')) {
    if (marketName.includes('1x') || marketName.includes('casa ou empate')) {
      return homeScore >= awayScore;
    }
    if (marketName.includes('x2') || marketName.includes('empate ou fora')) {
      return awayScore >= homeScore;
    }
    if (marketName.includes('12') || marketName.includes('casa ou fora')) {
      return homeScore !== awayScore;
    }
  }

  // Team to score / Team wins
  const normalizedHome = normalizeMarketName(homeTeam);
  const normalizedAway = normalizeMarketName(awayTeam);
  
  if (marketName.includes(normalizedHome) || marketName.includes(homeTeam.toLowerCase())) {
    if (marketName.includes('marca') || marketName.includes('score')) {
      return homeScore > 0;
    }
    if (marketName.includes('vence') || marketName.includes('win') || marketName.includes('vitoria')) {
      return homeScore > awayScore;
    }
  }
  
  if (marketName.includes(normalizedAway) || marketName.includes(awayTeam.toLowerCase())) {
    if (marketName.includes('marca') || marketName.includes('score')) {
      return awayScore > 0;
    }
    if (marketName.includes('vence') || marketName.includes('win') || marketName.includes('vitoria')) {
      return awayScore > homeScore;
    }
  }

  // Correct Score
  if (marketType === 'correct_score' || marketName.includes('placar')) {
    const scoreMatch = prediction.market_name.match(/(\d+)\s*[-xX]\s*(\d+)/);
    if (scoreMatch) {
      return parseInt(scoreMatch[1]) === homeScore && parseInt(scoreMatch[2]) === awayScore;
    }
  }

  // Handicap
  if (marketType === 'handicap' || marketName.includes('handicap')) {
    const handicapMatch = prediction.market_name.match(/([-+]?\d+\.?\d*)/);
    if (handicapMatch) {
      const handicap = parseFloat(handicapMatch[1]);
      if (marketName.includes('casa') || marketName.includes('home')) {
        return (homeScore + handicap) > awayScore;
      } else {
        return (awayScore + handicap) > homeScore;
      }
    }
  }

  return null;
}

// Update accuracy metrics by market type
async function updateAccuracyMetrics(supabase: any) {
  try {
    const { data: allResults, error } = await supabase
      .from('prediction_results')
      .select('was_accurate, brier_score, predicted_probability, market_name')
      .limit(50000);

    if (error) {
      console.error('[VALIDATE] Erro ao buscar resultados para métricas:', error.message);
      return;
    }

    if (!allResults || allResults.length === 0) {
      console.log('[VALIDATE] Nenhum resultado para calcular métricas');
      return;
    }

    // Calculate overall metrics
    const totalPredictions = allResults.length;
    const correctPredictions = allResults.filter((r: any) => r.was_accurate).length;
    const accuracyRate = (correctPredictions / totalPredictions) * 100;
    const avgBrierScore = allResults.reduce((sum: number, r: any) => sum + (r.brier_score || 0), 0) / totalPredictions;
    const avgPredictedProb = allResults.reduce((sum: number, r: any) => sum + r.predicted_probability, 0) / totalPredictions;

    // Upsert overall metrics
    await supabase
      .from('accuracy_metrics')
      .upsert({
        metric_type: 'overall',
        metric_key: 'all',
        total_predictions: totalPredictions,
        correct_predictions: correctPredictions,
        accuracy_rate: accuracyRate,
        avg_brier_score: avgBrierScore,
        avg_predicted_probability: avgPredictedProb,
        last_calculated_at: new Date().toISOString(),
      }, { onConflict: 'metric_type,metric_key' });

    // Calculate per-market metrics
    const marketGroups: Record<string, any[]> = {};
    allResults.forEach((r: any) => {
      const marketKey = normalizeMarketName(r.market_name).split(' ').slice(0, 3).join('_');
      if (!marketGroups[marketKey]) marketGroups[marketKey] = [];
      marketGroups[marketKey].push(r);
    });

    for (const [marketKey, results] of Object.entries(marketGroups)) {
      if (results.length < 10) continue; // Min sample size
      
      const total = results.length;
      const correct = results.filter((r: any) => r.was_accurate).length;
      const accuracy = (correct / total) * 100;
      const avgBrier = results.reduce((sum: number, r: any) => sum + (r.brier_score || 0), 0) / total;

      await supabase
        .from('accuracy_metrics')
        .upsert({
          metric_type: 'market',
          metric_key: marketKey,
          total_predictions: total,
          correct_predictions: correct,
          accuracy_rate: accuracy,
          avg_brier_score: avgBrier,
          avg_predicted_probability: results.reduce((sum: number, r: any) => sum + r.predicted_probability, 0) / total,
          last_calculated_at: new Date().toISOString(),
        }, { onConflict: 'metric_type,metric_key' });
    }

    console.log(`[VALIDATE] Métricas: ${accuracyRate.toFixed(1)}% (${correctPredictions}/${totalPredictions})`);
  } catch (err) {
    console.error('[VALIDATE] Erro em updateAccuracyMetrics:', err);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('[VALIDATE] Iniciando validação...');

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseKey) {
      console.error('[VALIDATE] Missing environment variables');
      return new Response(
        JSON.stringify({ error: "Configuração do servidor inválida" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    const supabaseClient = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false }
    });

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Body inválido" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const { matchId, revalidate, recalculateAll, validateAllPending } = body;
    
    // NEW: Validate ALL pending finished matches with predictions but no results
    if (validateAllPending) {
      console.log('[VALIDATE] Validando TODOS os jogos finalizados pendentes...');
      
      // Find finished matches with predictions but no validation results
      const { data: pendingMatches, error: pendingError } = await supabaseClient
        .from('matches')
        .select(`
          id, home_team, away_team, home_score, away_score,
          predictions(id, market_name, market_type, probability)
        `)
        .eq('status', 'finished')
        .not('home_score', 'is', null)
        .limit(200);

      if (pendingError) {
        return new Response(
          JSON.stringify({ error: `Erro ao buscar partidas: ${pendingError.message}` }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
        );
      }

      // Filter matches that have predictions but no results
      const { data: existingResultMatchIds } = await supabaseClient
        .from('prediction_results')
        .select('match_id');
      
      const validatedMatchIds = new Set((existingResultMatchIds || []).map(r => r.match_id));
      
      const matchesToValidate = (pendingMatches || []).filter(m => 
        !validatedMatchIds.has(m.id) && 
        m.predictions && 
        m.predictions.length > 0
      );

      console.log(`[VALIDATE] ${matchesToValidate.length} jogos pendentes de validação`);

      let totalValidated = 0;
      let totalCorrect = 0;
      let totalIncorrect = 0;
      let matchesProcessed = 0;

      for (const match of matchesToValidate) {
        const homeScore = match.home_score ?? 0;
        const awayScore = match.away_score ?? 0;
        const results = [];

        for (const prediction of match.predictions) {
          const actualResult = validatePrediction(
            prediction,
            homeScore,
            awayScore,
            match.home_team,
            match.away_team
          );

          if (actualResult === null) continue;

          const wasAccurate = prediction.probability >= 0.5 ? actualResult : !actualResult;
          const brierScore = Math.pow(prediction.probability - (actualResult ? 1 : 0), 2);

          results.push({
            prediction_id: prediction.id,
            match_id: match.id,
            market_name: prediction.market_name,
            predicted_probability: prediction.probability,
            actual_result: actualResult,
            was_accurate: wasAccurate,
            brier_score: brierScore,
          });
        }

        if (results.length > 0) {
          const { error: upsertError } = await supabaseClient
            .from('prediction_results')
            .upsert(results, { onConflict: 'prediction_id', ignoreDuplicates: false });

          if (!upsertError) {
            totalValidated += results.length;
            totalCorrect += results.filter(r => r.was_accurate).length;
            totalIncorrect += results.filter(r => !r.was_accurate).length;
            matchesProcessed++;
          }
        }
      }

      // Update metrics
      await updateAccuracyMetrics(supabaseClient);

      console.log(`[VALIDATE] Batch concluído: ${matchesProcessed} jogos, ${totalValidated} predições (${totalCorrect}✓ ${totalIncorrect}✗)`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          matchesProcessed,
          totalValidated,
          totalCorrect,
          totalIncorrect,
          accuracy: totalValidated > 0 ? ((totalCorrect / totalValidated) * 100).toFixed(1) : 0
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    // Special mode: recalculate all existing prediction_results
    if (recalculateAll) {
      console.log('[VALIDATE] Recalculando todos os resultados existentes...');
      
      const { data: allResults, error: fetchError } = await supabaseClient
        .from('prediction_results')
        .select('id, prediction_id, predicted_probability, actual_result');
      
      if (fetchError) {
        return new Response(
          JSON.stringify({ error: `Erro ao buscar resultados: ${fetchError.message}` }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
        );
      }

      let corrected = 0;
      for (const result of allResults || []) {
        const prob = result.predicted_probability;
        const actual = result.actual_result;
        const newWasAccurate = prob >= 0.5 ? actual : !actual;
        const newBrierScore = Math.pow(prob - (actual ? 1 : 0), 2);
        
        const { error: updateError } = await supabaseClient
          .from('prediction_results')
          .update({ 
            was_accurate: newWasAccurate,
            brier_score: newBrierScore
          })
          .eq('id', result.id);
        
        if (!updateError) corrected++;
      }

      await updateAccuracyMetrics(supabaseClient);

      return new Response(
        JSON.stringify({ success: true, corrected, total: allResults?.length || 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    if (!matchId) {
      return new Response(
        JSON.stringify({ error: "matchId é obrigatório" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    console.log(`[VALIDATE] Buscando partida ${matchId}...`);

    // Buscar partida finalizada
    const { data: match, error: matchError } = await supabaseClient
      .from('matches')
      .select('id, home_team, away_team, home_score, away_score, status')
      .eq('id', matchId)
      .eq('status', 'finished')
      .maybeSingle();

    if (matchError) {
      console.error('[VALIDATE] Erro ao buscar partida:', matchError.message);
      return new Response(
        JSON.stringify({ error: `Erro ao buscar partida: ${matchError.message}` }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    if (!match) {
      console.log('[VALIDATE] Partida não encontrada ou não finalizada');
      return new Response(
        JSON.stringify({ error: "Partida não encontrada ou não finalizada" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 404 }
      );
    }

    const homeScore = match.home_score ?? 0;
    const awayScore = match.away_score ?? 0;

    console.log(`[VALIDATE] Partida: ${match.home_team} ${homeScore}-${awayScore} ${match.away_team}`);

    // Buscar predições da partida
    const { data: predictions, error: predError } = await supabaseClient
      .from('predictions')
      .select('id, match_id, market_name, market_type, probability')
      .eq('match_id', matchId);

    if (predError) {
      console.error('[VALIDATE] Erro ao buscar predições:', predError.message);
      return new Response(
        JSON.stringify({ error: `Erro ao buscar predições: ${predError.message}` }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    if (!predictions || predictions.length === 0) {
      console.log('[VALIDATE] Nenhuma predição encontrada');
      return new Response(
        JSON.stringify({ success: true, validated: 0, message: "Nenhuma predição encontrada" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[VALIDATE] ${predictions.length} predições encontradas`);

    // Se revalidate=true, deletar resultados anteriores
    if (revalidate) {
      const { error: delError } = await supabaseClient
        .from('prediction_results')
        .delete()
        .eq('match_id', matchId);
      
      if (delError) {
        console.error('[VALIDATE] Erro ao deletar resultados anteriores:', delError.message);
      }
    } else {
      // Verificar resultados já existentes
      const { data: existingResults } = await supabaseClient
        .from('prediction_results')
        .select('prediction_id')
        .eq('match_id', matchId);

      if (existingResults && existingResults.length > 0) {
        const existingIds = new Set(existingResults.map(r => r.prediction_id));
        const newPredictions = predictions.filter(p => !existingIds.has(p.id));
        
        if (newPredictions.length === 0) {
          console.log('[VALIDATE] Todas as predições já foram validadas');
          return new Response(
            JSON.stringify({ success: true, validated: 0, message: "Todas as predições já foram validadas" }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    const results = [];
    let skipped = 0;

    for (const prediction of predictions) {
      const actualResult = validatePrediction(
        prediction,
        homeScore,
        awayScore,
        match.home_team,
        match.away_team
      );

      if (actualResult === null) {
        skipped++;
        continue;
      }

      // FIX CRÍTICO: probability está em decimal (0-1), não em porcentagem!
      // Se prob >= 0.5, prevemos que o evento acontece → wasAccurate = actualResult
      // Se prob < 0.5, prevemos que o evento NÃO acontece → wasAccurate = !actualResult
      const wasAccurate = prediction.probability >= 0.5 ? actualResult : !actualResult;
      
      // Brier Score: (prob - outcome)^2 onde prob já está em 0-1
      const brierScore = Math.pow(prediction.probability - (actualResult ? 1 : 0), 2);

      results.push({
        prediction_id: prediction.id,
        match_id: matchId,
        market_name: prediction.market_name,
        predicted_probability: prediction.probability,
        actual_result: actualResult,
        was_accurate: wasAccurate,
        brier_score: brierScore,
      });
    }

    // Inserir/atualizar resultados usando upsert
    if (results.length > 0) {
      const { error: upsertError } = await supabaseClient
        .from('prediction_results')
        .upsert(results, { 
          onConflict: 'prediction_id',
          ignoreDuplicates: false 
        });

      if (upsertError) {
        console.error('[VALIDATE] Erro ao salvar resultados:', upsertError.message);
        return new Response(
          JSON.stringify({ error: `Erro ao salvar resultados: ${upsertError.message}` }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
        );
      }

      // Atualizar métricas de forma assíncrona (não bloquear resposta)
      updateAccuracyMetrics(supabaseClient).catch(err => {
        console.error('[VALIDATE] Erro async em métricas:', err);
      });
    }

    const correctCount = results.filter(r => r.was_accurate).length;
    const incorrectCount = results.filter(r => !r.was_accurate).length;

    console.log(`[VALIDATE] Concluído: ${results.length} validadas (${correctCount} ✓, ${incorrectCount} ✗, ${skipped} ignoradas)`);

    return new Response(
      JSON.stringify({
        success: true,
        validated: results.length,
        correct: correctCount,
        incorrect: incorrectCount,
        skipped,
        results
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[VALIDATE] Erro fatal:', errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
