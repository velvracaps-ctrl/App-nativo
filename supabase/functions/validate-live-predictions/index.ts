import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Validar predição durante jogo ao vivo
function validateLivePrediction(
  prediction: any,
  homeScore: number,
  awayScore: number,
  elapsed: number
): { hit: boolean; pending: boolean; reason: string } | null {
  const totalGoals = homeScore + awayScore;
  const marketName = prediction.market_name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  // Over goals - podem ser validados durante o jogo (English & Portuguese)
  const isOver05 = marketName.includes('over 0.5') || marketName.includes('mais de 0.5') || marketName.includes('acima de 0.5');
  const isOver15 = marketName.includes('over 1.5') || marketName.includes('mais de 1.5') || marketName.includes('acima de 1.5');
  const isOver25 = marketName.includes('over 2.5') || marketName.includes('mais de 2.5') || marketName.includes('acima de 2.5');
  const isOver35 = marketName.includes('over 3.5') || marketName.includes('mais de 3.5') || marketName.includes('acima de 3.5');
  
  if (isOver05) {
    if (totalGoals >= 1) return { hit: true, pending: false, reason: `Acertou! ${totalGoals} gols marcados` };
    if (elapsed >= 80) return { hit: false, pending: false, reason: 'Improvável aos 80+' };
    return { hit: false, pending: true, reason: 'Aguardando gols' };
  }
  
  if (isOver15) {
    if (totalGoals >= 2) return { hit: true, pending: false, reason: `Acertou! ${totalGoals} gols` };
    if (elapsed >= 85 && totalGoals < 2) return { hit: false, pending: false, reason: 'Improvável' };
    return { hit: false, pending: true, reason: 'Aguardando' };
  }
  
  if (isOver25) {
    if (totalGoals >= 3) return { hit: true, pending: false, reason: `Acertou! ${totalGoals} gols` };
    if (elapsed >= 85 && totalGoals < 2) return { hit: false, pending: false, reason: 'Improvável' };
    return { hit: false, pending: true, reason: 'Aguardando' };
  }
  
  if (isOver35) {
    if (totalGoals >= 4) return { hit: true, pending: false, reason: `Acertou! ${totalGoals} gols` };
    return { hit: false, pending: true, reason: 'Aguardando' };
  }
  
  // Under goals - only validatable when match is near end or finished
  const isUnder25 = marketName.includes('under 2.5') || marketName.includes('menos de 2.5');
  const isUnder35 = marketName.includes('under 3.5') || marketName.includes('menos de 3.5');
  
  if (isUnder25) {
    if (totalGoals >= 3) return { hit: false, pending: false, reason: `Perdeu - ${totalGoals} gols` };
    if (elapsed >= 85) return { hit: true, pending: false, reason: `Acertou! ${totalGoals} gols` };
    return { hit: false, pending: true, reason: 'Aguardando final' };
  }
  
  if (isUnder35) {
    if (totalGoals >= 4) return { hit: false, pending: false, reason: `Perdeu - ${totalGoals} gols` };
    if (elapsed >= 85) return { hit: true, pending: false, reason: `Acertou! ${totalGoals} gols` };
    return { hit: false, pending: true, reason: 'Aguardando final' };
  }

  // BTTS (Ambas Marcam) - CRITICAL: differentiate between "Sim" (Yes) and "Não" (No)
  const isBttsMarket = marketName.includes('btts') || marketName.includes('ambas marcam');
  if (isBttsMarket) {
    const bothScored = homeScore > 0 && awayScore > 0;
    const isBttsNo = marketName.includes('nao') || marketName.includes('no ') || marketName.includes('- nao') || marketName.includes('- no');
    const isBttsYes = !isBttsNo; // Default to Yes if not explicitly No
    
    if (isBttsYes) {
      if (bothScored) return { hit: true, pending: false, reason: 'Ambas marcaram!' };
      if (elapsed >= 85 && !bothScored) return { hit: false, pending: false, reason: 'Um time zerado' };
      return { hit: false, pending: true, reason: 'Aguardando gols' };
    } else {
      // BTTS No - both teams should NOT score
      if (elapsed >= 85 && !bothScored) return { hit: true, pending: false, reason: 'Apenas um time marcou!' };
      if (bothScored) return { hit: false, pending: false, reason: 'Ambas marcaram - perdeu' };
      return { hit: false, pending: true, reason: 'Aguardando final' };
    }
  }

  // Time específico marca
  if (marketName.includes('marca') && !marketName.includes('ambas')) {
    if (marketName.includes('casa') || marketName.includes('home')) {
      if (homeScore > 0) return { hit: true, pending: false, reason: 'Casa marcou!' };
    }
    if (marketName.includes('fora') || marketName.includes('away') || marketName.includes('visitante')) {
      if (awayScore > 0) return { hit: true, pending: false, reason: 'Visitante marcou!' };
    }
  }

  // Resultado parcial (verificável apenas próximo ao final)
  if (elapsed >= 80) {
    if (marketName.includes('vitoria casa') || marketName.includes('1x2 casa') || marketName === '1') {
      if (homeScore > awayScore) {
        return { hit: true, pending: false, reason: `Casa vencendo ${homeScore}x${awayScore} aos ${elapsed}'` };
      }
    }
    
    if (marketName.includes('vitoria fora') || marketName.includes('1x2 fora') || marketName === '2') {
      if (awayScore > homeScore) {
        return { hit: true, pending: false, reason: `Fora vencendo ${homeScore}x${awayScore} aos ${elapsed}'` };
      }
    }
    
    if (marketName.includes('empate') || marketName === 'x') {
      if (homeScore === awayScore) {
        return { hit: true, pending: false, reason: `Empate ${homeScore}x${awayScore} aos ${elapsed}'` };
      }
    }
    
    // Double Chance markets
    const is1X = marketName.includes('1x') || marketName.includes('casa ou empate');
    const isX2 = marketName.includes('x2') || marketName.includes('empate ou fora');
    const is12 = marketName.includes('12') || marketName.includes('casa ou fora');
    
    if (is1X && homeScore >= awayScore) {
      return { hit: true, pending: false, reason: `Casa ou Empate: ${homeScore}x${awayScore}` };
    }
    if (isX2 && awayScore >= homeScore) {
      return { hit: true, pending: false, reason: `Empate ou Fora: ${homeScore}x${awayScore}` };
    }
    if (is12 && homeScore !== awayScore) {
      return { hit: true, pending: false, reason: `Sem empate: ${homeScore}x${awayScore}` };
    }
  }

  return null; // Não validável durante o jogo
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('[VALIDATE-LIVE] Iniciando validação ao vivo...');

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const body = await req.json();
    const { matchId } = body;

    if (!matchId) {
      return new Response(
        JSON.stringify({ error: "matchId obrigatório" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Buscar partida ao vivo
    const { data: match, error: matchError } = await supabase
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .eq('status', 'live')
      .maybeSingle();

    if (matchError || !match) {
      console.log('[VALIDATE-LIVE] Partida não encontrada ou não ao vivo');
      return new Response(
        JSON.stringify({ success: false, message: 'Partida não ao vivo' }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const homeScore = match.home_score ?? 0;
    const awayScore = match.away_score ?? 0;
    const elapsed = match.elapsed ?? 0;

    console.log(`[VALIDATE-LIVE] ${match.home_team} ${homeScore}-${awayScore} ${match.away_team} - ${elapsed}'`);

    // Buscar predições da partida
    const { data: predictions, error: predError } = await supabase
      .from('predictions')
      .select('*')
      .eq('match_id', matchId);

    if (predError || !predictions || predictions.length === 0) {
      return new Response(
        JSON.stringify({ success: true, validated: 0, message: 'Sem predições' }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const hitPredictions: any[] = [];
    const validationResults: any[] = [];

    for (const pred of predictions) {
      const result = validateLivePrediction(pred, homeScore, awayScore, elapsed);
      
      if (result) {
        validationResults.push({
          prediction_id: pred.id,
          market_name: pred.market_name,
          ...result
        });

        if (result.hit) {
          hitPredictions.push({
            prediction: pred,
            result
          });
        }
      }
    }

    console.log(`[VALIDATE-LIVE] ${hitPredictions.length} predições acertadas de ${predictions.length}`);

    // Se tiver predições acertadas, disparar regeneração de novas predições
    let regenerated = false;
    if (hitPredictions.length > 0) {
      console.log('[VALIDATE-LIVE] Disparando regeneração de predições...');
      
      // Chamar auto-analyze para regenerar predições com contexto atualizado
      const { error: analyzeError } = await supabase.functions.invoke('auto-analyze-matches', {
        body: { matchId, forceReanalyze: true }
      });

      if (analyzeError) {
        console.error('[VALIDATE-LIVE] Erro ao regenerar:', analyzeError);
      } else {
        regenerated = true;
        console.log('[VALIDATE-LIVE] Novas predições geradas com sucesso!');
      }

      // Criar notificação para usuários que favoritaram este jogo
      const notifications = hitPredictions.slice(0, 3).map(h => ({
        match_id: matchId,
        title: '🎯 Palpite Acertado!',
        message: `${h.prediction.market_name}: ${h.result.reason}. Novos palpites disponíveis!`,
        type: 'prediction_hit'
      }));

      // Buscar usuários que favoritaram
      const { data: favorites } = await supabase
        .from('favorites')
        .select('user_id')
        .eq('match_id', matchId);

      if (favorites && favorites.length > 0) {
        const userNotifications = favorites.flatMap(fav => 
          notifications.map(n => ({ ...n, user_id: fav.user_id }))
        );

        if (userNotifications.length > 0) {
          await supabase.from('user_notifications').insert(userNotifications.slice(0, 20));
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        match: `${match.home_team} ${homeScore}-${awayScore} ${match.away_team}`,
        elapsed,
        totalPredictions: predictions.length,
        validated: validationResults.length,
        hits: hitPredictions.length,
        regenerated,
        hitMarkets: hitPredictions.map(h => h.prediction.market_name)
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[VALIDATE-LIVE] Erro:', errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
