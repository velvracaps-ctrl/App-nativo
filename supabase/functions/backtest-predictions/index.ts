import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Normalize market name for comparison
function normalizeMarketName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s\.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Extract threshold from market name
function extractNumber(name: string): number | null {
  const match = name.match(/(\d+\.?\d*)/);
  return match ? parseFloat(match[1]) : null;
}

// Validate prediction result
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
  
  // Result-based predictions (1X2)
  if (marketType === 'result' || marketName.includes('vitoria') || marketName.includes('empate')) {
    if (marketName.includes('casa') || marketName.includes('home') || 
        (marketName.includes('1') && !marketName.includes('x') && !marketName.includes('2'))) {
      return homeScore > awayScore;
    }
    if (marketName.includes('fora') || marketName.includes('away') || marketName.includes('visitante')) {
      return awayScore > homeScore;
    }
    if (marketName.includes('empate') || marketName.includes('draw') || marketName === 'x') {
      return homeScore === awayScore;
    }
  }

  // Over/Under goals
  if (marketType === 'goals' || marketName.includes('over') || marketName.includes('acima') || 
      marketName.includes('mais de') || marketName.includes('gol')) {
    const threshold = extractNumber(prediction.market_name);
    if (threshold !== null) {
      if (marketName.includes('over') || marketName.includes('acima') || marketName.includes('mais de')) {
        return totalGoals > threshold;
      }
      if (marketName.includes('under') || marketName.includes('abaixo') || marketName.includes('menos de')) {
        return totalGoals < threshold;
      }
    }
  }

  // BTTS
  if (marketType === 'btts' || marketName.includes('ambas') || marketName.includes('btts')) {
    const bothScored = homeScore > 0 && awayScore > 0;
    if (marketName.includes('nao') || marketName.includes('no')) return !bothScored;
    return bothScored;
  }

  // Team scores
  const normalizedHome = normalizeMarketName(homeTeam);
  const normalizedAway = normalizeMarketName(awayTeam);
  
  if (marketName.includes(normalizedHome) && marketName.includes('marca')) {
    return homeScore > 0;
  }
  if (marketName.includes(normalizedAway) && marketName.includes('marca')) {
    return awayScore > 0;
  }

  return null;
}

// Calculate Kelly stake recommendation
function calculateKellyStake(probability: number, odds: number): number {
  const p = probability;
  const q = 1 - p;
  const b = odds - 1;
  const kelly = (b * p - q) / b;
  return Math.max(0, Math.min(kelly * 0.25, 0.05)); // 25% Kelly, max 5% stake
}

// Calculate ROI for a set of predictions
function calculateROI(results: any[]): { roi: number; profit: number; totalStaked: number } {
  let totalStaked = 0;
  let totalReturns = 0;

  for (const r of results) {
    const stake = 1; // Unit stake
    const odds = r.odds || (1 / (r.predicted_probability / 100));
    totalStaked += stake;
    
    if (r.was_accurate && r.actual_result) {
      totalReturns += stake * odds;
    }
  }

  const profit = totalReturns - totalStaked;
  const roi = totalStaked > 0 ? (profit / totalStaked) * 100 : 0;
  
  return { roi, profit, totalStaked };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('[BACKTEST] Iniciando backtesting automático...');

    // 1. Find finished matches without validated predictions
    const { data: finishedMatches, error: matchError } = await supabase
      .from('matches')
      .select(`
        id, home_team, away_team, home_score, away_score, league, match_date,
        predictions(id, market_name, market_type, probability, odds, confidence_level, is_premium)
      `)
      .eq('status', 'finished')
      .not('home_score', 'is', null)
      .order('match_date', { ascending: false })
      .limit(100);

    if (matchError) throw matchError;

    // 2. Get already validated prediction IDs
    const { data: existingResults } = await supabase
      .from('prediction_results')
      .select('prediction_id');

    const validatedIds = new Set(existingResults?.map(r => r.prediction_id) || []);

    const results = {
      matchesProcessed: 0,
      predictionsValidated: 0,
      correct: 0,
      incorrect: 0,
      skipped: 0,
      newResults: [] as any[],
    };

    // 3. Process each match
    for (const match of finishedMatches || []) {
      if (!match.predictions || match.predictions.length === 0) continue;

      const homeScore = match.home_score ?? 0;
      const awayScore = match.away_score ?? 0;

      for (const prediction of match.predictions) {
        // Skip already validated
        if (validatedIds.has(prediction.id)) continue;

        const actualResult = validatePrediction(
          prediction,
          homeScore,
          awayScore,
          match.home_team,
          match.away_team
        );

        if (actualResult === null) {
          results.skipped++;
          continue;
        }

        // Calculate accuracy
        const prob = prediction.probability / 100;
        const wasAccurate = prob >= 0.5 ? actualResult : !actualResult;
        
        // Brier Score
        const brierScore = Math.pow(prob - (actualResult ? 1 : 0), 2);

        results.newResults.push({
          prediction_id: prediction.id,
          match_id: match.id,
          market_name: prediction.market_name,
          predicted_probability: prediction.probability,
          actual_result: actualResult,
          was_accurate: wasAccurate,
          brier_score: brierScore,
          odds: prediction.odds || (1 / prob),
          confidence_level: prediction.confidence_level,
          is_premium: prediction.is_premium,
        });

        if (wasAccurate) results.correct++;
        else results.incorrect++;
        results.predictionsValidated++;
      }
      
      results.matchesProcessed++;
    }

    // 4. Insert new results
    if (results.newResults.length > 0) {
      const insertData = results.newResults.map(r => ({
        prediction_id: r.prediction_id,
        match_id: r.match_id,
        market_name: r.market_name,
        predicted_probability: r.predicted_probability,
        actual_result: r.actual_result,
        was_accurate: r.was_accurate,
        brier_score: r.brier_score,
      }));

      const { error: insertError } = await supabase
        .from('prediction_results')
        .insert(insertData);

      if (insertError) {
        console.error('[BACKTEST] Erro ao inserir resultados:', insertError);
      }
    }

    // 5. Calculate and update metrics
    await updateDetailedMetrics(supabase);

    console.log(`[BACKTEST] Concluído: ${results.predictionsValidated} predições validadas (${results.correct} corretas, ${results.incorrect} incorretas)`);

    return new Response(
      JSON.stringify({
        success: true,
        ...results,
        timestamp: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[BACKTEST] Erro:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function updateDetailedMetrics(supabase: any) {
  try {
    // Get all results with prediction details
    const { data: allResults } = await supabase
      .from('prediction_results')
      .select('*')
      .order('calculated_at', { ascending: false });

    if (!allResults || allResults.length === 0) return;

    // Overall metrics
    const totalPredictions = allResults.length;
    const correctPredictions = allResults.filter((r: any) => r.was_accurate).length;
    const accuracyRate = (correctPredictions / totalPredictions) * 100;
    const avgBrierScore = allResults.reduce((sum: number, r: any) => sum + (r.brier_score || 0), 0) / totalPredictions;
    const avgPredictedProb = allResults.reduce((sum: number, r: any) => sum + r.predicted_probability, 0) / totalPredictions;

    // Calculate ROI simulation
    const roiData = calculateROI(allResults);

    // Upsert overall metric
    await supabase.from('accuracy_metrics').upsert({
      metric_type: 'overall',
      metric_key: 'all',
      total_predictions: totalPredictions,
      correct_predictions: correctPredictions,
      accuracy_rate: accuracyRate,
      avg_brier_score: avgBrierScore,
      avg_predicted_probability: avgPredictedProb,
      confidence_interval: roiData.roi, // Using this field for ROI
      last_calculated_at: new Date().toISOString(),
    }, { onConflict: 'metric_type,metric_key' });

    // Metrics by market type
    const marketGroups: Record<string, any[]> = {};
    for (const r of allResults) {
      const marketKey = normalizeMarketType(r.market_name);
      if (!marketGroups[marketKey]) marketGroups[marketKey] = [];
      marketGroups[marketKey].push(r);
    }

    for (const [market, results] of Object.entries(marketGroups)) {
      const total = results.length;
      if (total < 5) continue; // Skip markets with too few samples
      
      const correct = results.filter((r: any) => r.was_accurate).length;
      const accuracy = (correct / total) * 100;
      const brier = results.reduce((s: number, r: any) => s + (r.brier_score || 0), 0) / total;
      const marketRoi = calculateROI(results);

      await supabase.from('accuracy_metrics').upsert({
        metric_type: 'market',
        metric_key: market,
        total_predictions: total,
        correct_predictions: correct,
        accuracy_rate: accuracy,
        avg_brier_score: brier,
        avg_predicted_probability: results.reduce((s: number, r: any) => s + r.predicted_probability, 0) / total,
        confidence_interval: marketRoi.roi,
        last_calculated_at: new Date().toISOString(),
      }, { onConflict: 'metric_type,metric_key' });
    }

    // Metrics by confidence level
    const confidenceGroups: Record<string, any[]> = {};
    for (const r of allResults) {
      // Infer confidence from probability
      let conf = 'Média';
      if (r.predicted_probability >= 70) conf = 'Alta';
      else if (r.predicted_probability < 50) conf = 'Baixa';
      
      if (!confidenceGroups[conf]) confidenceGroups[conf] = [];
      confidenceGroups[conf].push(r);
    }

    for (const [conf, results] of Object.entries(confidenceGroups)) {
      const total = results.length;
      if (total < 3) continue;
      
      const correct = results.filter((r: any) => r.was_accurate).length;
      const accuracy = (correct / total) * 100;
      const confRoi = calculateROI(results);

      await supabase.from('accuracy_metrics').upsert({
        metric_type: 'confidence',
        metric_key: conf,
        total_predictions: total,
        correct_predictions: correct,
        accuracy_rate: accuracy,
        avg_brier_score: results.reduce((s: number, r: any) => s + (r.brier_score || 0), 0) / total,
        avg_predicted_probability: results.reduce((s: number, r: any) => s + r.predicted_probability, 0) / total,
        confidence_interval: confRoi.roi,
        last_calculated_at: new Date().toISOString(),
      }, { onConflict: 'metric_type,metric_key' });
    }

    console.log(`[BACKTEST] Métricas atualizadas: ${accuracyRate.toFixed(1)}% acurácia geral, ROI: ${roiData.roi.toFixed(2)}%`);

  } catch (error) {
    console.error('[BACKTEST] Erro ao atualizar métricas:', error);
  }
}

function normalizeMarketType(marketName: string): string {
  const name = marketName.toLowerCase();
  
  if (name.includes('vitoria') || name.includes('empate') || name.includes('1x2')) return '1X2';
  if (name.includes('over') || name.includes('acima')) {
    if (name.includes('2.5')) return 'Over 2.5';
    if (name.includes('1.5')) return 'Over 1.5';
    if (name.includes('3.5')) return 'Over 3.5';
    if (name.includes('0.5')) return 'Over 0.5';
    return 'Over/Under';
  }
  if (name.includes('under') || name.includes('abaixo')) return 'Under';
  if (name.includes('ambas') || name.includes('btts')) return 'BTTS';
  if (name.includes('marca')) return 'Team Scores';
  if (name.includes('escanteio') || name.includes('corner')) return 'Corners';
  if (name.includes('cartao') || name.includes('card')) return 'Cards';
  
  return 'Other';
}
