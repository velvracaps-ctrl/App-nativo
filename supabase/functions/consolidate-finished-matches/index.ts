import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Função para normalizar nomes de mercado
function normalizeMarketName(name: string): string {
  return name.toLowerCase().trim()
    .replace(/\s+/g, ' ')
    .replace('over', 'mais de')
    .replace('under', 'menos de')
    .replace('goals', 'gols')
    .replace('corners', 'escanteios');
}

// Função para validar predição
function validatePrediction(
  marketType: string,
  marketName: string,
  homeScore: number,
  awayScore: number,
  cornersHome?: number | null,
  cornersAway?: number | null,
  yellowCardsHome?: number | null,
  yellowCardsAway?: number | null,
  redCardsHome?: number | null,
  redCardsAway?: number | null
): boolean | null {
  const normalizedName = normalizeMarketName(marketName);
  const normalizedType = marketType.toLowerCase();
  const totalGoals = homeScore + awayScore;
  const totalCorners = (cornersHome || 0) + (cornersAway || 0);
  const totalCards = (yellowCardsHome || 0) + (yellowCardsAway || 0) + (redCardsHome || 0) + (redCardsAway || 0);

  switch (normalizedType) {
    case 'result':
      if (normalizedName.includes('vitória casa') || normalizedName.includes('casa vence')) {
        return homeScore > awayScore;
      } else if (normalizedName.includes('vitória fora') || normalizedName.includes('fora vence')) {
        return awayScore > homeScore;
      } else if (normalizedName.includes('empate')) {
        return homeScore === awayScore;
      } else if (normalizedName.startsWith('vitória ')) {
        // Formato incorreto "Vitória [Time]" - assumir como vitória casa se for o primeiro time mencionado
        // Não podemos validar corretamente sem saber qual time é casa/fora
        // Retornar null para não criar resultado incorreto
        return null;
      }
      break;

    case 'goals':
      if (normalizedName.includes('mais de 0.5') || normalizedName.includes('mais de 0,5')) {
        return totalGoals > 0;
      } else if (normalizedName.includes('mais de 1.5') || normalizedName.includes('mais de 1,5')) {
        return totalGoals > 1;
      } else if (normalizedName.includes('mais de 2.5') || normalizedName.includes('mais de 2,5')) {
        return totalGoals > 2;
      } else if (normalizedName.includes('mais de 3.5') || normalizedName.includes('mais de 3,5')) {
        return totalGoals > 3;
      } else if (normalizedName.includes('menos de 2.5') || normalizedName.includes('menos de 2,5')) {
        return totalGoals < 3;
      } else if (normalizedName.includes('menos de 3.5') || normalizedName.includes('menos de 3,5')) {
        return totalGoals < 4;
      } else if (normalizedName.includes('menos de 1.5') || normalizedName.includes('menos de 1,5')) {
        return totalGoals < 2;
      }
      break;

    case 'btts':
      if (normalizedName.includes('sim') || normalizedName.includes('yes')) {
        return homeScore > 0 && awayScore > 0;
      } else if (normalizedName.includes('não') || normalizedName.includes('no')) {
        return homeScore === 0 || awayScore === 0;
      }
      break;

    case 'double_chance':
      if (normalizedName.includes('1x') || normalizedName.includes('casa ou empate')) {
        return homeScore >= awayScore;
      } else if (normalizedName.includes('x2') || normalizedName.includes('empate ou fora')) {
        return awayScore >= homeScore;
      } else if (normalizedName.includes('12') || normalizedName.includes('casa ou fora')) {
        return homeScore !== awayScore;
      }
      break;

    case 'corners':
    case 'escanteios':
      // Só validar se temos dados de escanteios
      if (cornersHome === null || cornersAway === null) return null;
      
      if (normalizedName.includes('mais de 7.5') || normalizedName.includes('mais de 7,5')) {
        return totalCorners > 7;
      } else if (normalizedName.includes('mais de 8.5') || normalizedName.includes('mais de 8,5')) {
        return totalCorners > 8;
      } else if (normalizedName.includes('mais de 9.5') || normalizedName.includes('mais de 9,5')) {
        return totalCorners > 9;
      } else if (normalizedName.includes('mais de 10.5') || normalizedName.includes('mais de 10,5')) {
        return totalCorners > 10;
      } else if (normalizedName.includes('mais de 11.5') || normalizedName.includes('mais de 11,5')) {
        return totalCorners > 11;
      } else if (normalizedName.includes('menos de 9.5') || normalizedName.includes('menos de 9,5')) {
        return totalCorners < 10;
      } else if (normalizedName.includes('menos de 10.5') || normalizedName.includes('menos de 10,5')) {
        return totalCorners < 11;
      }
      break;

    case 'cards':
    case 'cartões':
      // Só validar se temos dados de cartões
      if (yellowCardsHome === null || yellowCardsAway === null) return null;
      
      if (normalizedName.includes('mais de 2.5') || normalizedName.includes('mais de 2,5')) {
        return totalCards > 2;
      } else if (normalizedName.includes('mais de 3.5') || normalizedName.includes('mais de 3,5')) {
        return totalCards > 3;
      } else if (normalizedName.includes('mais de 4.5') || normalizedName.includes('mais de 4,5')) {
        return totalCards > 4;
      } else if (normalizedName.includes('mais de 5.5') || normalizedName.includes('mais de 5,5')) {
        return totalCards > 5;
      } else if (normalizedName.includes('menos de 4.5') || normalizedName.includes('menos de 4,5')) {
        return totalCards < 5;
      } else if (normalizedName.includes('menos de 5.5') || normalizedName.includes('menos de 5,5')) {
        return totalCards < 6;
      }
      break;

    case 'correct_score':
      const scoreMatch = marketName.match(/(\d+)[-x](\d+)/i);
      if (scoreMatch) {
        return parseInt(scoreMatch[1]) === homeScore && parseInt(scoreMatch[2]) === awayScore;
      }
      break;
  }

  return null;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const body = await req.json().catch(() => ({}));
    const { batchSize = 50, dryRun = false } = body;

    console.log(`[consolidate-finished-matches] Iniciando consolidação. Batch size: ${batchSize}, Dry run: ${dryRun}`);

    // Buscar jogos finalizados que têm predições mas não têm resultados consolidados
    const { data: matchesToConsolidate, error: matchesError } = await supabase
      .from('matches')
      .select(`
        id,
        home_score,
        away_score,
        home_team,
        away_team,
        corners_home,
        corners_away,
        yellow_cards_home,
        yellow_cards_away,
        red_cards_home,
        red_cards_away,
        predictions!inner(id, market_name, market_type, probability)
      `)
      .in('status', ['FT', 'AET', 'PEN', 'finished'])
      .not('home_score', 'is', null)
      .not('away_score', 'is', null)
      .limit(batchSize);

    if (matchesError) {
      throw new Error(`Erro ao buscar jogos: ${matchesError.message}`);
    }

    if (!matchesToConsolidate || matchesToConsolidate.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Nenhum jogo para consolidar',
          processed: 0 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[consolidate-finished-matches] Encontrados ${matchesToConsolidate.length} jogos para processar`);

    let processedMatches = 0;
    let processedPredictions = 0;
    let skippedPredictions = 0;
    const errors: string[] = [];

    for (const match of matchesToConsolidate) {
      try {
        // Verificar se já tem resultados consolidados para este jogo
        const { data: existingResults } = await supabase
          .from('prediction_results')
          .select('prediction_id')
          .eq('match_id', match.id);

        const existingPredictionIds = new Set((existingResults || []).map(r => r.prediction_id));

        const resultsToInsert = [];

        for (const pred of (match.predictions || [])) {
          // Pular se já foi consolidado
          if (existingPredictionIds.has(pred.id)) {
            skippedPredictions++;
            continue;
          }

          const actualResult = validatePrediction(
            pred.market_type,
            pred.market_name,
            match.home_score,
            match.away_score,
            match.corners_home,
            match.corners_away,
            match.yellow_cards_home,
            match.yellow_cards_away,
            match.red_cards_home,
            match.red_cards_away
          );

          if (actualResult === null) {
            console.log(`[consolidate-finished-matches] Não foi possível validar: ${pred.market_name}`);
            continue;
          }

          const probability = pred.probability <= 1 ? pred.probability : pred.probability / 100;
          const wasAccurate = probability >= 0.5 ? actualResult : !actualResult;
          const brierScore = Math.pow(probability - (actualResult ? 1 : 0), 2);

          resultsToInsert.push({
            prediction_id: pred.id,
            match_id: match.id,
            market_name: pred.market_name,
            predicted_probability: probability,
            actual_result: actualResult,
            was_accurate: wasAccurate,
            brier_score: brierScore
          });
        }

        if (resultsToInsert.length > 0 && !dryRun) {
          const { error: insertError } = await supabase
            .from('prediction_results')
            .upsert(resultsToInsert, { onConflict: 'prediction_id' });

          if (insertError) {
            errors.push(`Erro ao inserir resultados para jogo ${match.id}: ${insertError.message}`);
          } else {
            processedPredictions += resultsToInsert.length;
          }
        } else if (dryRun) {
          processedPredictions += resultsToInsert.length;
        }

        processedMatches++;
      } catch (matchError: unknown) {
        const errorMsg = matchError instanceof Error ? matchError.message : String(matchError);
        errors.push(`Erro no jogo ${match.id}: ${errorMsg}`);
      }
    }

    // Atualizar métricas de acurácia (async, não bloqueia resposta)
    if (!dryRun && processedPredictions > 0) {
      supabase.functions.invoke('validate-predictions', {
        body: { recalculateAll: true }
      }).then(() => {
        console.log('[consolidate-finished-matches] Métricas de acurácia atualizadas');
      }).catch((err: unknown) => {
        console.error('[consolidate-finished-matches] Erro ao atualizar métricas:', err);
      });
    }

    const response = {
      success: true,
      dryRun,
      processedMatches,
      processedPredictions,
      skippedPredictions,
      errors: errors.length > 0 ? errors : undefined,
      message: dryRun 
        ? `[DRY RUN] Processaria ${processedPredictions} predições de ${processedMatches} jogos`
        : `Consolidados ${processedPredictions} resultados de ${processedMatches} jogos`
    };

    console.log('[consolidate-finished-matches] Resultado:', response);

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('[consolidate-finished-matches] Erro fatal:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMsg 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
